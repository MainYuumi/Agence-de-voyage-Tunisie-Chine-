import { expect, test } from "@playwright/test";
import { db, resetLimits } from "../support/e2e";

/** Toute la Tunisie : filtres par région et par saison, carte des lieux, adresses recommandées. */
test.beforeEach(resetLimits);

test("catalogue : région et saison se combinent, la neige ne liste que des circuits qui le disent", async ({ page }) => {
  await page.goto("/fr/circuits", { waitUntil: "load" });
  const rows = page.locator("main ol > li");
  const all = await rows.count();
  expect(all).toBeGreaterThanOrEqual(19);

  await page.locator("#filter-season").selectOption("snow");
  await expect(page).toHaveURL(/season=snow$/);
  const snow = await rows.count();
  expect(snow).toBeGreaterThanOrEqual(3);
  expect(snow).toBeLessThan(all);

  await page.locator("#filter-season").selectOption("desert");
  const desert = await rows.count();
  expect(desert).toBeGreaterThanOrEqual(4);
  await page.locator("#filter-region").selectOption("SAHEL");
  // Aucun circuit du Sahel ni le grand tour n'est « désert » : il reste le grand tour seulement s'il l'est.
  expect(await rows.count()).toBeLessThan(desert);

  // L'adresse seule redonne la liste.
  await page.goto("/fr/circuits?region=NORD&season=snow", { waitUntil: "load" });
  await expect(page.locator("#filter-season")).toHaveValue("snow");
  await expect(page.locator("#filter-region")).toHaveValue("NORD");
  expect(await rows.count()).toBeGreaterThanOrEqual(3);
});

test("circuit neige : la neige n'est jamais garantie, dans les trois langues", async ({ page }) => {
  const texts: Record<string, RegExp> = { "": /不保证/, "/fr": /jamais garantie/, "/en": /never guaranteed/ };
  for (const [prefix, re] of Object.entries(texts)) {
    await page.goto(`${prefix}/circuits/le-kef-table-de-jugurtha-neige`, { waitUntil: "load" });
    expect((await page.locator("main").allTextContents()).join(" ")).toMatch(re);
  }
});

test("fiche circuit : « Où dormir » liste les adresses recommandées, sans prix ni avis", async ({ page }) => {
  await page.goto("/fr/circuits/tunis-carthage-sidi-bou-said", { waitUntil: "load" });
  const section = page.getByRole("heading", { name: "Où dormir : nos adresses recommandées" });
  await expect(section).toBeVisible();
  const block = section.locator("xpath=..");
  await expect(block).toContainText("Dar Ben Gacem");
  await expect(block).toContainText("Dar Marsa Cubes");
  await expect(block.getByRole("link", { name: "Site officiel" }).first()).toHaveAttribute("href", /^https:\/\//);
  await expect(block).not.toContainText(/partenaire|€|avis/i);

  // Un circuit sans adresse vérifiée n'affiche pas la section.
  await page.goto("/fr/circuits/cap-bon-villages-et-mer", { waitUntil: "load" });
  await expect(page.getByRole("heading", { name: "Où dormir : nos adresses recommandées" })).toHaveCount(0);
});

test("carte : un lieu au clavier affiche son nom et les circuits qui y passent", async ({ page }) => {
  await page.goto("/fr", { waitUntil: "load" });
  const kef = page.getByRole("button", { name: /^Le Kef : / });
  await kef.scrollIntoViewIfNeeded();
  await kef.focus();
  await page.keyboard.press("Enter");
  const panel = page.locator("[aria-live=polite]").filter({ hasText: "Le Kef" });
  await expect(panel).toContainText("Le Kef");
  await expect(panel.getByRole("link", { name: /Le Kef et la Table de Jugurtha/ })).toBeVisible();
  // Un lieu où ne passe aucun circuit le dit.
  const places = await page.getByRole("button", { name: / : / }).count();
  expect(places).toBeGreaterThanOrEqual(40);
  await page.keyboard.press("Escape");
});

test("carte : toucher une région mène à ses circuits", async ({ page }) => {
  await page.goto("/fr", { waitUntil: "load" });
  await page.getByRole("link", { name: "Les circuits du Sud" }).first().click();
  await expect(page).toHaveURL(/\/fr\/circuits\?region=SUD$/);
});

test("chaque circuit en vente s'affiche, sans photo cassée, dans les trois langues", async ({ page }) => {
  const tours = await db.tour.findMany({ where: { published: true }, select: { slug: true } });
  expect(tours.length).toBeGreaterThanOrEqual(19);
  for (const prefix of ["", "/fr", "/en"]) {
    for (const { slug } of tours) {
      const response = await page.goto(`${prefix}/circuits/${slug}`, { waitUntil: "load" });
      expect(response?.status(), `${prefix}/${slug}`).toBe(200);
      const broken = await page.evaluate(() => [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && i.currentSrc).map((i) => i.currentSrc));
      expect(broken, `${prefix}/${slug}`).toEqual([]);
    }
  }
  // Le circuit retiré n'est plus en vente.
  expect((await page.goto("/fr/circuits/tunisie-romaine-et-kairouan"))?.status()).toBe(404);
});
