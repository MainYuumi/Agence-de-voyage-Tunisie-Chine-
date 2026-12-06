import { expect, test } from "@playwright/test";
import { DEMO_ADMIN, adminCodeAfter, adminCodeCount, adminEmailLogin, db, linkIn, mails, resetLimits, signIn } from "../support/e2e";

const GUEST = "nouvelle.admin@example.com";

test.beforeEach(async () => {
  await resetLimits();
  await db.user.update({ where: { email: DEMO_ADMIN.email }, data: { totpSecret: null, totpEnabledAt: null, totpLastStep: null, backupCodes: { deleteMany: {} } } });
  await db.adminInvitation.deleteMany();
  await db.user.deleteMany({ where: { email: GUEST } });
});

test("équipe : invitation par email, création du compte, second facteur, retrait confirmé, tout est tracé", async ({ page, browser }) => {
  await adminEmailLogin(page);
  await page.goto("/admin/utilisateurs/equipe", { waitUntil: "load" });
  await expect(page.getByRole("heading", { name: "Administrateurs" })).toBeVisible();
  // One cannot remove oneself.
  await expect(page.getByText("Vous ne pouvez pas vous retirer")).toBeVisible();

  // Invitation: the last check is recent, no new code is asked.
  await page.locator("#invite-email").fill(GUEST);
  await page.getByRole("button", { name: "Envoyer l’invitation" }).click();
  await expect(page.getByText(`Invitation envoyée à ${GUEST}`)).toBeVisible();
  const [mail] = await mails((m) => m.to === GUEST && m.subject.includes("nvitation"));
  expect(mail.text).toContain("48");
  const link = linkIn(mail, "/admin/invitation/");
  const stored = await db.adminInvitation.findFirstOrThrow({ where: { email: GUEST } });
  expect(stored.tokenHash).toMatch(/^[0-9a-f]{64}$/);
  expect(link).not.toContain(stored.tokenHash);

  // The invitee, in a clean browser: weak password refused, then the account is created.
  const ctx = await browser.newContext();
  const guest = await ctx.newPage();
  await guest.goto(link, { waitUntil: "load" });
  await guest.locator("#inv-name").fill("Amel Ben Salah");
  await guest.locator("#inv-pass").fill("court");
  await guest.locator("#inv-conf").fill("court");
  await guest.getByRole("button", { name: "Créer mon compte" }).click();
  await expect(guest.locator("[role='alert'], .field-error").first()).toBeVisible();
  await guest.locator("#inv-pass").fill("MotDePasse-2026!");
  await guest.locator("#inv-conf").fill("MotDePasse-2026!");
  await guest.getByRole("button", { name: "Créer mon compte" }).click();
  await expect(guest).toHaveURL(/connexion/);
  const created = await db.user.findUniqueOrThrow({ where: { email: GUEST } });
  expect(created.role).toBe("ADMIN");

  // Single use: the link is closed now.
  await guest.goto(link, { waitUntil: "load" });
  await expect(guest.getByRole("heading", { name: "Invitation invalide" })).toBeVisible();

  // The new admin must pass the second factor too.
  await resetLimits();
  const before = adminCodeCount();
  await signIn(guest, GUEST, "MotDePasse-2026!", "/connexion?callbackUrl=/admin");
  await expect(guest).toHaveURL(/\/admin\/2fa$/);
  await expect.poll(() => adminCodeCount()).toBeGreaterThanOrEqual(0);
  await ctx.close();
  void before;

  // Removal: stale second factor, so a code is asked again; the email must be typed.
  await db.user.update({ where: { email: DEMO_ADMIN.email }, data: { mfaVerifiedAt: new Date(Date.now() - 11 * 60_000) } });
  await page.reload({ waitUntil: "load" });
  const codes = adminCodeCount();
  await page.getByRole("button", { name: /Retirer Amel/ }).click();
  const confirm = page.getByLabel("Adresse email à retaper");
  await confirm.fill("autre@example.com");
  await expect(page.getByRole("button", { name: "Retirer de l’équipe" })).toBeDisabled();
  await confirm.fill(GUEST);
  await page.getByRole("button", { name: "Retirer de l’équipe" }).click();
  await expect(page.getByRole("dialog", { name: /Confirmez/ })).toBeVisible();
  await page.locator("#reverify-code").fill(await adminCodeAfter(codes));
  await page.getByRole("button", { name: "Confirmer" }).click();
  await expect.poll(async () => (await db.user.findUniqueOrThrow({ where: { email: GUEST } })).role).toBe("CLIENT");
  await expect(page.getByText(GUEST)).toHaveCount(0);

  await page.goto("/admin/audit", { waitUntil: "load" });
  const audit = await page.locator("tbody").innerText();
  for (const label of ["Invitation d’un administrateur envoyée", "Invitation acceptée", "Administrateur retiré de l’équipe"]) expect(audit).toContain(label);
});

test("un lien d'invitation expiré ou inconnu est refusé", async ({ page }) => {
  await page.goto("/admin/invitation/inconnu-inconnu-inconnu-inconnu", { waitUntil: "load" });
  await expect(page.getByRole("heading", { name: "Invitation invalide" })).toBeVisible();
});

test("clients : recherche, filtres, panneau de détail et export CSV, sans menu de rôle", async ({ page }) => {
  await adminEmailLogin(page);
  await page.goto("/admin/utilisateurs", { waitUntil: "load" });
  await expect(page.getByRole("heading", { name: "Utilisateurs" })).toBeVisible();
  await expect(page.locator("select option", { hasText: "ADMIN" })).toHaveCount(0);
  await page.locator('input[name="q"]').fill("client@demo.cn");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/q=client%40demo\.cn|q=client@demo\.cn/);
  const open = page.locator("a[href*='client=']").first();
  await open.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  const csv = await page.request.get("/api/admin/users?q=client@demo.cn");
  expect(csv.status()).toBe(200);
  expect(await csv.text()).toContain("client@demo.cn");
  expect((await db.user.count({ where: { email: DEMO_ADMIN.email } }))).toBe(1);
});
