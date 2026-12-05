import { expect, test, type Page } from "@playwright/test";
import { DEMO_ADMIN, db, mails, resetLimits, signIn, totp } from "../support/e2e";

const step = () => Math.floor(Date.now() / 30_000);

/** A code from a time step the server has not accepted yet (a code is accepted once). */
async function freshCode(page: Page, secret: string, after: number) {
  while (step() <= after) await page.waitForTimeout(1000);
  return totp(secret);
}

test.beforeEach(async () => {
  await resetLimits();
  // Every attempt starts from an admin without a second factor, as after `npm run admin:create`.
  await db.user.update({ where: { email: DEMO_ADMIN.email }, data: { totpSecret: null, totpEnabledAt: null, totpLastStep: null, backupCodes: { deleteMany: {} } } });
});

test("administration : second facteur, réservations, changement de statut, export CSV et journal d'audit", async ({ page }) => {
  await signIn(page, DEMO_ADMIN.email, DEMO_ADMIN.password, "/connexion?callbackUrl=/admin");
  await expect(page).toHaveURL(/\/admin\/2fa$/);

  // Nothing is reachable before the second factor.
  await page.goto("/admin/reservations");
  await expect(page).toHaveURL(/\/admin\/2fa$/);
  expect((await page.request.get("/api/admin/reservations")).status()).toBe(403);

  // Setup: wrong code, then the code of the authenticator app.
  const secret = ((await page.locator("p.font-mono").textContent()) ?? "").replace(/\s/g, "");
  await page.locator("#setup-code").fill("000000");
  await page.getByRole("button", { name: /Activer/ }).click();
  await expect(page.locator("form [role='alert']").filter({ hasText: "incorrect" })).toBeVisible();
  await page.locator("#setup-code").fill(totp(secret));
  const setupStep = step();
  await page.getByRole("button", { name: /Activer/ }).click();
  const codes = page.locator('ul[aria-label="Codes de secours"] li');
  await expect(codes).toHaveCount(10);
  await page.getByRole("button", { name: /continuer/ }).click();
  await expect(page).toHaveURL(/\/admin$/);

  // A new sign-in asks for a code.
  await page.goto("about:blank");
  await page.context().clearCookies();
  await signIn(page, DEMO_ADMIN.email, DEMO_ADMIN.password, "/connexion?callbackUrl=/admin");
  await expect(page.locator("#mfa-code")).toBeVisible();
  await page.locator("#mfa-code").fill(await freshCode(page, secret, setupStep));
  await page.getByRole("button", { name: "Valider" }).click();
  await expect(page).toHaveURL(/\/admin$/);

  // Status change of a pending booking, traced.
  const pending = await db.booking.findFirstOrThrow({ where: { status: "PENDING" }, orderBy: { createdAt: "asc" } });
  await page.goto(`/admin/reservations?q=${pending.reference}`, { waitUntil: "load" });
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await page.locator("tbody tr select").first().selectOption("CANCELLED");
  await expect.poll(async () => (await db.booking.findUniqueOrThrow({ where: { id: pending.id } })).status).toBe("CANCELLED");

  const csv = await page.request.get(`/api/admin/reservations?q=${pending.reference}`);
  expect(csv.status()).toBe(200);
  const lines = (await csv.text()).replace(/^﻿/, "").trim().split(/\r?\n/);
  expect(lines[0]).toContain('"total_tnd"');
  expect(lines).toHaveLength(2);
  expect(lines[1]).toContain(pending.reference);

  await page.goto("/admin/audit", { waitUntil: "load" });
  const audit = await page.locator("tbody").innerText();
  for (const label of ["Double authentification activée", "Connexion : second facteur accepté", "Statut de réservation changé", "Export CSV des réservations"]) expect(audit).toContain(label);

  // Travel notebook: generated, read, then sent; sending unlocks only after the preview and the confirmation.
  const confirmed = await db.booking.findFirstOrThrow({ where: { status: "CONFIRMED" }, include: { user: true }, orderBy: { createdAt: "asc" } });
  await page.goto(`/admin/reservations?q=${confirmed.reference}`, { waitUntil: "load" });
  await page.getByRole("link", { name: "Générer le carnet" }).click();
  await expect(page).toHaveURL(new RegExp(`/admin/reservations/${confirmed.id}/carnet$`));
  await expect(page.getByRole("button", { name: /^Envoyer à/ })).toHaveCount(0);
  await page.getByLabel("Langue du carnet").selectOption("fr");
  await page.getByLabel(/Mot de bienvenue/).fill("Bienvenue, à très bientôt en Tunisie.");
  await page.getByRole("button", { name: "Générer l’aperçu" }).click();
  await expect(page.getByRole("link", { name: /Ouvrir l’aperçu/ })).toBeVisible();
  const send = page.getByRole("button", { name: /^Envoyer à/ });
  await expect(send).toBeDisabled();
  // Changing the note makes the preview stale: nothing can be sent until it is generated again.
  await page.getByLabel(/Mot de bienvenue/).fill("Bienvenue !");
  await expect(send).toHaveCount(0);
  await page.getByRole("button", { name: "Régénérer l’aperçu" }).click();
  await page.getByLabel(/J’ai ouvert et relu/).check();
  await send.click();
  await expect(page.getByText(`Carnet envoyé à ${confirmed.user.email}`)).toBeVisible();
  const [carnet] = await mails((m) => m.to === confirmed.user.email && m.subject.startsWith("Votre carnet de voyage"));
  expect(carnet.attachments?.[0]).toMatchObject({ filename: `carnet-${confirmed.reference}-fr.pdf`, contentType: "application/pdf" });
  expect(carnet.attachments?.[0].bytes).toBeGreaterThan(10_000);

  await page.goto("/admin/audit", { waitUntil: "load" });
  expect(await page.locator("tbody").innerText()).toContain("Carnet de voyage envoyé au client");
});
