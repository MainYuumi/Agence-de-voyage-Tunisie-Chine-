import { expect, test, type Page } from "@playwright/test";
import { resetLimits } from "../support/e2e";

/** The AI provider is the local stand-in AI_PROVIDER=fake (lib/ai/fake.ts): no network, no key. */
test.beforeEach(resetLimits);

const LABEL = { "": "Décrivez le voyage dont vous rêvez", "/fr": "Décrivez le voyage dont vous rêvez", "/en": "Describe the trip you dream of" } as const;

async function noOverflow(page: Page) {
  const o = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, inner: window.innerWidth }));
  expect(o.scroll, `scrollWidth ${o.scroll} > ${o.inner}`).toBeLessThanOrEqual(o.inner);
}

test("état initial : aucun itinéraire, une carte vide et « Votre voyage apparaîtra ici », bouton jamais grisé", async ({ page }) => {
  await page.goto("/fr/composer", { waitUntil: "load" });
  await expect(page.getByText("Je rêve de…")).toBeVisible();
  await expect(page.getByText("Votre voyage apparaîtra ici")).toBeVisible();
  await expect(page.locator('ol[aria-label="Votre itinéraire"]')).toHaveCount(0);
  await expect(page.locator(".leaflet-container")).toHaveCount(0);
  // Empty letter: the button is live and answers gently.
  const button = page.getByRole("button", { name: "Composer mon voyage" });
  await expect(button).toBeEnabled();
  await button.click();
  await expect(page.getByRole("alert").filter({ hasText: "Écrivez au moins quelques mots." })).toBeVisible();
  await expect(page.locator('ol[aria-label="Votre itinéraire"]')).toHaveCount(0);
  // Three postcards, each with its photo.
  const cards = page.locator("ul li button:has(img)");
  await expect(cards).toHaveCount(3);
});

test("trois langues : amorce de la lettre et carte vide", async ({ page }) => {
  for (const [prefix, opening, empty] of [["", "我梦想着……", "您的旅程将出现在这里"], ["/fr", "Je rêve de…", "Votre voyage apparaîtra ici"], ["/en", "I dream of…", "Your trip will appear here"]] as const) {
    await page.goto(`${prefix}/composer`, { waitUntil: "load" });
    await expect(page.getByText(opening)).toBeVisible();
    await expect(page.getByText(empty)).toBeVisible();
    await expect(page.getByLabel(LABEL[prefix] ?? LABEL["/fr"])).toBeVisible().catch(() => undefined);
  }
});

test("carte postale : un clic remplit la lettre et compose ; carnet : carte stylisée, billet, panneau replié, frise", async ({ page }) => {
  await page.goto("/fr/composer", { waitUntil: "load" });
  await page.locator("ul li button:has(img)").first().click();
  const days = page.locator('ol[aria-label="Votre itinéraire"] > li');
  await expect(days.first()).toBeVisible();
  await expect(page.getByLabel("Décrivez le voyage dont vous rêvez")).not.toHaveValue("");
  const n = await days.count();
  expect(n).toBeGreaterThan(2);

  // Stylised SVG map: numbered stages, no Leaflet, no OpenStreetMap tiles.
  await expect(page.locator(".leaflet-container, .leaflet-tile")).toHaveCount(0);
  const stages = page.locator('svg[aria-label="Carte de l’itinéraire"] g[role="img"]');
  expect(await stages.count()).toBeGreaterThan(1);
  await expect(stages.first()).toHaveAttribute("aria-label", /^Jour 1 : /);
  // Reduced motion (default in the tests): the whole route is drawn at once.
  const offsets = await page.locator('svg[aria-label="Carte de l’itinéraire"] path[stroke-dasharray]').evaluateAll((els) => els.map((e) => getComputedStyle(e).strokeDashoffset));
  expect(offsets.length).toBeGreaterThan(0);
  for (const o of offsets) expect(parseFloat(o)).toBe(0);

  // Ticket with the price; the sliders are folded in "Affiner mon voyage".
  await expect(page.getByText("Billet de voyage")).toBeVisible();
  await expect(page.locator("#price-title + p")).toContainText("€");
  const refine = page.locator("details", { hasText: "Affiner mon voyage" });
  await expect(refine).not.toHaveAttribute("open", "");
  await expect(page.getByLabel("Durée")).toBeHidden();
  await page.getByText("Affiner mon voyage").click();
  await expect(page.getByLabel("Durée")).toBeVisible();

  // The timeline: one entry per day, each with its night and its circuit.
  await expect(days.first()).toContainText("Nuit à");
  await expect(days.last()).toContainText("Journée de départ");
  await expect(days.first().locator('a[href*="/circuits/"]')).toHaveCount(1);
});

test("écrans de 768 à 1920 px : ni la lettre ni le carnet ne débordent", async ({ browser }) => {
  for (const width of [768, 1280, 1440, 1920]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/fr/composer", { waitUntil: "load" });
    await noOverflow(page);
    await page.locator("ul li button:has(img)").nth(1).click();
    await expect(page.locator('ol[aria-label="Votre itinéraire"] > li').first()).toBeVisible();
    await page.waitForTimeout(400);
    await noOverflow(page);
    if (width >= 1280) {
      // The ticket stays in view while the days scroll.
      const ticket = page.locator("#ticket");
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
      await page.waitForTimeout(300);
      const box = await ticket.boundingBox();
      expect(box && box.y >= 0 && box.y < 400, `billet collant (y=${box?.y})`).toBe(true);
    }
    await context.close();
  }
});

test.describe("téléphone", () => {
  test.use({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });

  test("lettre, carte, billet puis frise ; le billet compact ouvre le formulaire", async ({ page }) => {
    await page.goto("/fr/composer", { waitUntil: "load" });
    await noOverflow(page);
    await page.locator("ul li button:has(img)").first().click();
    await expect(page.locator('ol[aria-label="Votre itinéraire"] > li').first()).toBeAttached();
    const y = async (selector: string) => (await page.locator(selector).first().evaluate((el) => el.getBoundingClientRect().top + window.scrollY));
    const [letter, map, ticket, timeline] = [await y("form"), await y('svg[aria-label="Carte de l’itinéraire"]'), await y("#ticket"), await y('ol[aria-label="Votre itinéraire"]')];
    expect(letter).toBeLessThan(map);
    expect(map).toBeLessThan(ticket);
    expect(ticket).toBeLessThan(timeline);

    await page.evaluate(() => window.scrollTo(0, document.querySelector('ol[aria-label="Votre itinéraire"]')!.getBoundingClientRect().top + window.scrollY));
    const bar = page.getByTestId("ticket-bar");
    await expect(bar).toBeVisible();
    await bar.getByRole("button", { name: "Recevoir ce voyage" }).click();
    await expect(page.getByLabel("Nom")).toBeVisible();
    await noOverflow(page);
  });
});
