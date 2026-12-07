import { expect, test, type Page } from "@playwright/test";

/** First published tour of the test database. */
async function firstTour(page: Page, prefix = "/fr") {
  await page.goto(`${prefix}/circuits`, { waitUntil: "load" });
  const href = (await page.locator('a[href*="/circuits/"]').first().getAttribute("href"))!;
  await page.goto(href, { waitUntil: "load" });
}

const overlap = (a: { x: number; y: number; width: number; height: number }, b: { x: number; y: number; width: number; height: number }) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

for (const prefix of ["", "/fr", "/en"]) {
  test(`fiche circuit ${prefix || "/zh"} : jours numérotés, frise, jour ouvert mis en valeur, prix en tête de carte`, async ({ page }) => {
    await firstTour(page, prefix);
    const days = page.locator(".tour-day");
    expect(await days.count()).toBeGreaterThan(1);
    const digit = days.first().locator(".tour-day-digit");
    expect(parseFloat(await digit.evaluate((el) => getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(48);
    await expect(days.first()).toHaveAttribute("data-open", "");
    await expect(days.nth(1)).not.toHaveAttribute("data-open", "");
    // The pointed line between two days and the marker.
    expect(await days.first().evaluate((el) => getComputedStyle(el, "::before").borderLeftStyle)).toBe("dotted");
    await expect(days.first().locator(".tour-day-marker")).toBeVisible();
    // Opening a day.
    await days.nth(1).getByRole("button").click();
    await expect(days.nth(1)).toHaveAttribute("data-open", "");
    await expect(page.getByTestId("booking-from-price")).toBeVisible();
  });
}

test("1440 px : le bouton flottant est compact, à gauche, et ne recouvre pas la carte de réservation", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await firstTour(page);
  const launcher = page.getByTestId("composer-launcher");
  const l = (await launcher.boundingBox())!;
  expect(l.width).toBe(64);
  for (const y of [0, 600, 1500, 3000]) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    const card = await page.locator("#reserver form").boundingBox();
    const now = (await launcher.boundingBox())!;
    if (card) expect(overlap(now, card)).toBe(false);
  }
});

test("375 px : le bouton s'efface devant le formulaire et reste au-dessus de la barre", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await firstTour(page);
  const bar = (await page.locator("div.fixed.inset-x-0.bottom-0.z-40").first().boundingBox())!;
  const l = (await page.getByTestId("composer-launcher").boundingBox())!;
  expect(l.y + l.height).toBeLessThanOrEqual(bar.y);
  await page.locator("#reserver").scrollIntoViewIfNeeded();
  await page.locator("#reserver form").scrollIntoViewIfNeeded();
  await expect(page.getByTestId("launcher-slot")).toHaveCSS("visibility", "hidden");
  await expect(page.locator("#bw-date")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

/** Captures for review: SHOTS=1 npx playwright test tests/e2e/tour-page.spec.ts -g captures */
test("captures de la fiche circuit (SHOTS=1)", async ({ page }) => {
  test.skip(!process.env.SHOTS, "captures à la demande");
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: width === 1440 ? 900 : 780 });
    await firstTour(page);
    await page.addStyleTag({ content: "*{animation:none!important}" });
    const out = `docs/screenshots/tour/${width}`;
    const days = page.locator(".tour-day");
    // Programme folded, then one day open.
    await page.getByRole("button", { name: /Tout déplier|Expand all/ }).click();
    await page.getByRole("button", { name: /Tout replier|Collapse all/ }).click();
    await page.locator(".tour-timeline").scrollIntoViewIfNeeded();
    await page.locator("#programme-title").scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${out}-programme-replie.png` });
    await days.nth(1).getByRole("button").click();
    await days.nth(1).scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${out}-jour-deplie.png` });
    await page.locator("#reserver").scrollIntoViewIfNeeded();
    await page.locator("#bw-date").fill("2030-05-10");
    await page.screenshot({ path: `${out}-carte-devis.png` });
  }
});

test("captures du panneau du composeur avec la recherche par photo (SHOTS=1)", async ({ page }) => {
  test.skip(!process.env.SHOTS, "captures à la demande");
  const sharp = (await import("sharp")).default;
  const photo = await sharp({ create: { width: 600, height: 400, channels: 3, background: { r: 200, g: 170, b: 120 } } }).png().toBuffer();
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: width === 1440 ? 900 : 780 });
    await page.goto("/fr", { waitUntil: "load" });
    await page.getByTestId("composer-launcher").click();
    const dialog = page.getByRole("dialog");
    await page.screenshot({ path: `docs/screenshots/tour/${width}-composeur-panneau.png` });
    await dialog.getByRole("button", { name: /Une photo vous inspire/ }).click();
    await dialog.locator("#launcher-photo-file").setInputFiles({ name: "lieu.png", mimeType: "image/png", buffer: photo });
    await dialog.getByRole("button", { name: "Trouver ce lieu" }).click();
    await expect(dialog.getByTestId("photo-place")).toBeVisible();
    await page.screenshot({ path: `docs/screenshots/tour/${width}-composeur-recherche-photo.png` });
  }
});
