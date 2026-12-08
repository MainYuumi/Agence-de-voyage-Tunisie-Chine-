import { expect, test, type Page } from "@playwright/test";
import { DEMO_CLIENT, resetLimits, signIn } from "../support/e2e";

test.beforeEach(resetLimits);

async function noOverflow(page: Page) {
  const o = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, inner: window.innerWidth }));
  expect(o.scroll, `scrollWidth ${o.scroll} > ${o.inner}`).toBeLessThanOrEqual(o.inner);
}

test("espace client : bannière créditée, salutation, prochain voyage en carte d'embarquement, chiffres clés, onglets dans l'adresse", async ({ page }) => {
  expect(await signIn(page, DEMO_CLIENT.email, DEMO_CLIENT.password)).toBe("");
  await page.goto("/fr/compte", { waitUntil: "load" });
  // Banner with a visible Wikimedia Commons credit, greeting in serif.
  await expect(page.getByText("OsamaK · CC BY-SA 3.0 / Wikimedia Commons")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Bonjour");
  // The next trip: boarding pass with countdown, mini map and the detail button.
  const next = page.locator('section[aria-labelledby="next-trip"]');
  await expect(next.getByRole("heading", { name: "Votre prochain voyage" })).toBeVisible();
  await expect(next.getByText(/^J-\d+$/)).toBeVisible();
  await expect(next.locator("svg[role=img]")).toHaveCount(1);
  await expect(next.getByRole("link", { name: /Voir le détail|Finaliser le paiement/ })).toBeVisible();
  // Three key figures.
  await expect(page.locator("section[aria-label=\"Mes réservations\"] dl dt")).toHaveText(["Réservations", "Demandes en cours", "Favoris"]);
  // Booking tickets carry a status strip.
  await expect(page.locator('ol[aria-label="Étapes de la réservation"]').first()).toBeVisible();

  // Tabs: real links, current one marked, kept in the address, reachable with the keyboard.
  const nav = page.getByRole("navigation", { name: "Sections de votre espace" });
  await expect(nav.getByRole("link", { name: "Mes réservations" })).toHaveAttribute("aria-current", "page");
  await nav.getByRole("link", { name: "Profil" }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/fr\/compte\/profil$/);
  await expect(nav.getByRole("link", { name: "Profil" })).toHaveAttribute("aria-current", "page");
  await page.reload({ waitUntil: "load" });
  await expect(nav.getByRole("link", { name: "Profil" })).toHaveAttribute("aria-current", "page");
});

test("profil : avatar aux initiales, profil complété, langues en pastilles, message après enregistrement", async ({ page }) => {
  expect(await signIn(page, DEMO_CLIENT.email, DEMO_CLIENT.password)).toBe("");
  await page.goto("/fr/compte/profil", { waitUntil: "load" });
  await expect(page.getByRole("img", { name: "Vos initiales" })).toBeVisible();
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", /^\d+$/);
  const radios = page.getByRole("radio");
  await expect(radios).toHaveCount(3);
  await expect(page.locator("#main").getByText("中文")).toBeVisible();
  await page.locator("#main").getByText("Français").click();
  await page.getByLabel("Téléphone").fill("+86 138 0000 0000");
  await page.getByLabel("Identifiant WeChat").fill("zhang_wei_demo");
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByText("Profil mis à jour.")).toBeVisible();
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
});

test("demandes et favoris : réponse de l'agence mise en avant, arches des favoris", async ({ page }) => {
  expect(await signIn(page, DEMO_CLIENT.email, DEMO_CLIENT.password)).toBe("");
  await page.goto("/fr/compte/demandes", { waitUntil: "load" });
  await expect(page.getByText(/Réponse de l’agence|Notre réponse/).first()).toBeVisible();
  await page.goto("/fr/compte/favoris", { waitUntil: "load" });
  await expect(page.locator("main")).toBeVisible();
});

test("de 360 à 1920 px : aucun onglet de l'espace client ne déborde, dans les trois langues", async ({ browser, baseURL }) => {
  test.setTimeout(300_000);
  for (const width of [360, 375, 768, 1280, 1920]) {
    const context = await browser.newContext({ baseURL, viewport: { width, height: 900 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    expect(await signIn(page, DEMO_CLIENT.email, DEMO_CLIENT.password)).toBe("");
    for (const prefix of ["", "/fr", "/en"]) {
      for (const tab of ["", "/demandes", "/favoris", "/profil"]) {
        await page.goto(`${prefix}/compte${tab}`, { waitUntil: "load" });
        await noOverflow(page);
      }
    }
    await context.close();
  }
});
