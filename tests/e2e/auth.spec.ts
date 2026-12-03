import { expect, test } from "@playwright/test";
import { DEMO_CLIENT, db, humanCheckDone, linkIn, mails, resetLimits, signIn } from "../support/e2e";

test.describe("Connexion et inscription", () => {
  test.beforeEach(resetLimits);

  test("le compte client de démonstration se connecte et arrive sur son espace", async ({ page, context }) => {
    expect(await signIn(page, DEMO_CLIENT.email, DEMO_CLIENT.password)).toBe("");
    await expect(page).toHaveURL(/\/fr\/compte/);
    const session = (await context.cookies()).find((c) => c.name.includes("authjs.session-token"));
    expect(session?.httpOnly).toBe(true);
    expect(session?.sameSite).toBe("Lax");
  });

  test("inscription : lien de confirmation obligatoire avant la première connexion", async ({ page }) => {
    const email = `e2e.${Date.now()}@example.cn`;
    await page.goto("/fr/inscription", { waitUntil: "load" });
    await page.locator('input[name="name"]').fill("Zhou Min");
    await page.locator('input[name="email"]').fill(email);
    await page.locator('input[name="password"]').fill("Voyage2027!");
    await page.locator('input[name="confirmPassword"]').fill("Voyage2027!");
    await page.locator("#acceptTerms").check();
    await humanCheckDone(page);
    await page.locator('form button[type="submit"]').click();
    await expect(page.getByText("Vérifiez votre boîte mail")).toBeVisible();

    // Refused until the address is confirmed.
    expect(await signIn(page, email, "Voyage2027!")).toContain("pas encore confirmée");

    const [mail] = await mails((m) => m.to === email);
    const link = linkIn(mail, "verifier-email");
    await page.goto(link.replace(/token=([^&]+)/, (_, t: string) => `token=${t.slice(0, -2)}xx`), { waitUntil: "load" });
    await expect(page.getByText(/plus valable/)).toBeVisible();
    await page.goto(link, { waitUntil: "load" });
    await expect(page).toHaveURL(/verified=1/);
    expect((await db.user.findUnique({ where: { email } }))?.emailVerified).toBeInstanceOf(Date);

    expect(await signIn(page, email, "Voyage2027!")).toBe("");
    await expect(page).toHaveURL(/\/fr\/compte/);
  });

  test("5 mots de passe faux : l'adresse est bloquée, même avec le bon mot de passe", async ({ page }) => {
    const email = "wang.fang@example.cn";
    for (let i = 1; i <= 4; i++) expect(await signIn(page, email, `Mauvais${i}!`)).toContain("incorrect");
    expect(await signIn(page, email, "Mauvais5!")).toContain("bloquée");
    expect(await signIn(page, email, "Client1234!")).toContain("bloquée");
    // An address without an account is blocked the same way: nothing tells which accounts exist.
    for (let i = 1; i <= 4; i++) await signIn(page, "personne@nulle-part.example", `Mauvais${i}!`);
    expect(await signIn(page, "personne@nulle-part.example", "Mauvais5!")).toContain("bloquée");
  });

  test("un client n'entre pas dans l'administration", async ({ page }) => {
    await signIn(page, DEMO_CLIENT.email, DEMO_CLIENT.password);
    await page.goto("/admin");
    await expect(page).not.toHaveURL(/\/admin/);
    expect((await page.request.get("/api/admin/reservations")).status()).toBe(403);
  });
});
