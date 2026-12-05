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
