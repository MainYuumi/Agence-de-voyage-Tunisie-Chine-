import { expect, test } from "@playwright/test";
import { DEMO_ADMIN, adminCodeAfter, adminCodeCount, db, mails, resetLimits, signIn } from "../support/e2e";

/** Second factor by email (ADMIN_2FA_METHOD=email, the default): the code arrives in the test outbox. */
test.beforeEach(async () => {
  await resetLimits();
  await db.user.update({ where: { email: DEMO_ADMIN.email }, data: { totpSecret: null, totpEnabledAt: null, totpLastStep: null, backupCodes: { deleteMany: {} } } });
  await db.adminLoginCode.deleteMany();
});

test("code par email : rien n'est accessible avant, mauvais code refusé, bon code accepté, tout est tracé", async ({ page }) => {
  const before = adminCodeCount();
  await signIn(page, DEMO_ADMIN.email, DEMO_ADMIN.password, "/connexion?callbackUrl=/admin");
  await expect(page).toHaveURL(/\/admin\/2fa$/);
  await expect(page.getByText("a****@jasminsecret.tn")).toBeVisible();

  // The email: code, validity, advice if it was not the admin. The code is stored hashed.
  const code = await adminCodeAfter(before);
  const [mail] = (await mails((m) => m.to === DEMO_ADMIN.email && m.subject.startsWith("Votre code de connexion"), before + 1)).slice(-1);
  expect(mail.text).toContain("valable 10 minutes");
  expect(mail.text).toContain("Si ce n’est pas vous, changez votre mot de passe.");
  const stored = await db.adminLoginCode.findFirstOrThrow();
  expect(stored.codeHash).toMatch(/^[0-9a-f]{64}$/);
  expect(JSON.stringify(stored)).not.toContain(code);

  // Nothing is reachable before the code.
  await page.goto("/admin/reservations");
  await expect(page).toHaveURL(/\/admin\/2fa$/);
  expect((await page.request.get("/api/admin/reservations")).status()).toBe(403);
  // Not signed in elsewhere either: the account area sends back to the second step, the sign-in page shows its form,
  // and the header does not offer « Administration ».
  await page.goto("/compte");
  await expect(page).toHaveURL(/\/admin\/2fa$/);
  await page.goto("/connexion");
  await expect(page.locator("#email, input[type='email']").first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Administration" })).toHaveCount(0);
  await page.goto("/admin/2fa");

  const wrong = code === "000000" ? "111111" : "000000";
  await page.locator("#mfa-code").fill(wrong);
  await page.getByRole("button", { name: "Valider" }).click();
  await expect(page.locator("form [role='alert']").filter({ hasText: "incorrect" })).toBeVisible();

  await page.locator("#mfa-code").fill(code);
  await page.getByRole("button", { name: "Valider" }).click();
  await expect(page).toHaveURL(/\/admin$/);

  // Used once: the same code cannot open a second session.
  await page.goto("about:blank");
  await page.context().clearCookies();
  await signIn(page, DEMO_ADMIN.email, DEMO_ADMIN.password, "/connexion?callbackUrl=/admin");
  await page.locator("#mfa-code").fill(code);
  await page.getByRole("button", { name: "Valider" }).click();
  await expect(page.locator("form [role='alert']")).toContainText(/expiré|incorrect/);

  await page.goto("about:blank");
  await page.context().clearCookies();
  await resetLimits();
  await signIn(page, DEMO_ADMIN.email, DEMO_ADMIN.password, "/connexion?callbackUrl=/admin");
  await page.locator("#mfa-code").fill(await adminCodeAfter(before + 1));
  await page.getByRole("button", { name: "Valider" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto("/admin/audit", { waitUntil: "load" });
  const audit = await page.locator("tbody").innerText();
  for (const label of ["Code de connexion envoyé par email", "Connexion : second facteur accepté", "Second facteur refusé"]) expect(audit).toContain(label);
});

test("renvoyer le code : une minute d'attente, le nouveau code annule l'ancien", async ({ page }) => {
  await page.clock.install();
  const before = adminCodeCount();
  await signIn(page, DEMO_ADMIN.email, DEMO_ADMIN.password, "/connexion?callbackUrl=/admin");
  const first = await adminCodeAfter(before);

  const resend = page.getByRole("button", { name: /Renvoyer le code/ });
  await expect(resend).toBeDisabled();
  await expect(resend).toContainText("(60 s)");
  // The server-side limit is one per minute too: the server counts it on its own clock, here reset.
  await page.clock.runFor(61_000);
  await expect(resend).toBeEnabled();
  await resetLimits();
  await resend.click();
  await expect(page.getByText("Un nouveau code vient d’être envoyé")).toBeVisible();
  const second = await adminCodeAfter(before + 1);

  // The old code no longer works (unless, by chance, both are equal), the new one does.
  if (second !== first) {
    await page.locator("#mfa-code").fill(first);
    await page.getByRole("button", { name: "Valider" }).click();
    await expect(page.locator("form [role='alert']")).toContainText("incorrect");
  }
  await page.locator("#mfa-code").fill(second);
  await page.getByRole("button", { name: "Valider" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto("/admin/audit", { waitUntil: "load" });
  expect(await page.locator("tbody").innerText()).toContain("Code de connexion renvoyé par email");
});

test("recharger la page ne renvoie pas de code tant qu'un code valable attend", async ({ page }) => {
  const before = adminCodeCount();
  await signIn(page, DEMO_ADMIN.email, DEMO_ADMIN.password, "/connexion?callbackUrl=/admin");
  await adminCodeAfter(before);
  // Still one valid code: reloading the page sends nothing new.
  await page.reload();
  await page.waitForTimeout(1000);
  expect(adminCodeCount()).toBe(before + 1);
});

test("cinq mauvais essais annulent le code ; codes de secours si l'email est inaccessible", async ({ page }) => {
  const before = adminCodeCount();
  await signIn(page, DEMO_ADMIN.email, DEMO_ADMIN.password, "/connexion?callbackUrl=/admin");
  const code = await adminCodeAfter(before);
  const wrong = code === "000000" ? "111111" : "000000";
  for (let i = 0; i < 5; i++) {
    await page.locator("#mfa-code").fill(wrong);
    await page.getByRole("button", { name: "Valider" }).click();
    // The page empties the field once the server has answered (the previous error message is still on screen).
    await expect(page.locator("#mfa-code")).toHaveValue("");
  }
  // The right code no longer works: the row is gone.
  await expect.poll(() => db.adminLoginCode.count()).toBe(0);
  await page.locator("#mfa-code").fill(code);
  await page.getByRole("button", { name: "Valider" }).click();
  await expect(page.locator("form [role='alert']")).toContainText(/locked|Trop|expiré|annulé/);

  // Backup codes: generated from the security page (password), then used when the mailbox is out of reach.
  await resetLimits();
  await page.goto("about:blank");
  await page.context().clearCookies();
  await signIn(page, DEMO_ADMIN.email, DEMO_ADMIN.password, "/connexion?callbackUrl=/admin");
  await page.locator("#mfa-code").fill(await adminCodeAfter(before + 1));
  await page.getByRole("button", { name: "Valider" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto("/admin/securite", { waitUntil: "load" });
  await page.locator("#regen-password").fill(DEMO_ADMIN.password);
  await page.getByRole("button", { name: /Générer de nouveaux codes/ }).click();
  const items = page.locator('ul[aria-label="Codes de secours"] li');
  await expect(items).toHaveCount(10);
  const backup = (await items.first().textContent())!.trim();

  await page.goto("about:blank");
  await page.context().clearCookies();
  await resetLimits();
  await signIn(page, DEMO_ADMIN.email, DEMO_ADMIN.password, "/connexion?callbackUrl=/admin");
  await page.getByRole("button", { name: /code de secours/ }).click();
  await page.locator("#mfa-code").fill(backup);
  await page.getByRole("button", { name: "Valider" }).click();
  await expect(page).toHaveURL(/\/admin$/);
});

test("journal d'audit : le filtre par action s'applique côté serveur, le menu garde son choix, une action absente affiche un message vide", async ({ page }) => {
  const before = adminCodeCount();
  await signIn(page, DEMO_ADMIN.email, DEMO_ADMIN.password, "/connexion?callbackUrl=/admin");
  await page.locator("#mfa-code").fill(await adminCodeAfter(before));
  await page.getByRole("button", { name: "Valider" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await db.auditLog.deleteMany({ where: { action: "auth.password.reset" } });

  // Unfiltered: the sign-in produced several kinds of entries.
  await page.goto("/admin/audit", { waitUntil: "load" });
  const rows = page.locator("tbody tr");
  expect(await rows.count()).toBeGreaterThan(1);
  const all = await rows.count();

  // An action that is present: only those rows, the menu keeps its value, the address is shareable.
  await page.locator("#action").selectOption("auth.2fa.code.sent");
  await page.getByRole("button", { name: "Filtrer" }).click();
  await expect(page).toHaveURL(/\/admin\/audit\?.*action=auth\.2fa\.code\.sent/);
  await expect(page.locator("#action")).toHaveValue("auth.2fa.code.sent");
  const texts = await rows.allInnerTexts();
  expect(texts.length).toBeGreaterThan(0);
  for (const t of texts) expect(t).toContain("Code de connexion envoyé par email");
  expect(texts.length).toBeLessThan(all);
  await page.reload({ waitUntil: "load" });
  await expect(page.locator("#action")).toHaveValue("auth.2fa.code.sent");

  // An action with no entry: a message and a link, never the full list.
  await page.locator("#action").selectOption("auth.password.reset");
  await page.getByRole("button", { name: "Filtrer" }).click();
  await expect(page).toHaveURL(/action=auth\.password\.reset/);
  await expect(page.getByText("Aucune entrée pour ce filtre")).toBeVisible();
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await expect(page.locator("tbody").getByRole("link", { name: "Tout afficher" })).toHaveAttribute("href", "/admin/audit");
  await expect(page.locator("#action")).toHaveValue("auth.password.reset");
  await page.locator("tbody").getByRole("link", { name: "Tout afficher" }).click();
  await expect(page).toHaveURL(/\/admin\/audit$/);
  expect(await page.locator("tbody tr").count()).toBe(all);

  // An unknown value in the address never shows the full list.
  await page.goto("/admin/audit?action=nope.nothing", { waitUntil: "load" });
  await expect(page.getByText("Aucune entrée pour ce filtre")).toBeVisible();

  // By person and by period (Tunis days).
  await page.goto(`/admin/audit?qui=${encodeURIComponent(DEMO_ADMIN.email.toUpperCase())}`, { waitUntil: "load" });
  expect(await page.locator("tbody tr").count()).toBeGreaterThan(0);
  await expect(page.locator("#qui")).toHaveValue(DEMO_ADMIN.email.toUpperCase());
  await page.goto("/admin/audit?qui=personne-inconnue", { waitUntil: "load" });
  await expect(page.getByText("Aucune entrée pour ce filtre")).toBeVisible();
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Tunis" }).format(new Date());
  await page.goto(`/admin/audit?du=${today}&au=${today}`, { waitUntil: "load" });
  expect(await page.locator("tbody tr").count()).toBe(all);
  await page.goto("/admin/audit?du=2001-01-01&au=2001-01-02", { waitUntil: "load" });
  await expect(page.getByText("Aucune entrée pour ce filtre")).toBeVisible();
});
