import { expect, test } from "@playwright/test";

const LANGS = [
  ["/", "生成我的旅程"],
  ["/fr", "Composer mon voyage"],
  ["/en", "Compose my trip"],
] as const;

for (const [path, name] of LANGS) {
  test(`lanceur ${path || "/"} : ouverture, Échap, croix, clic à l'extérieur`, async ({ page }) => {
    await page.goto(path, { waitUntil: "load" });
    const launcher = page.getByTestId("composer-launcher");
    await expect(launcher).toBeVisible();
    await expect(launcher).toHaveAccessibleName(name);

    await launcher.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("textarea")).toBeFocused();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");

    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(launcher).toBeFocused();

    await launcher.click();
    await dialog.getByRole("button", { name: /Fermer|Close|关闭/ }).click();
    await expect(dialog).toHaveCount(0);

    await launcher.click();
    await page.getByTestId("launcher-backdrop").click({ position: { x: 10, y: 300 } });
    await expect(dialog).toHaveCount(0);
  });
}

test("le focus reste dans le panneau (Tab boucle)", async ({ page }) => {
  await page.goto("/fr", { waitUntil: "load" });
  await page.getByTestId("composer-launcher").click();
  const dialog = page.getByRole("dialog");
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press("Tab");
    expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
  }
});

test("absent du composeur, de la connexion et du compte ; plus de section composeur sur l'accueil", async ({ page }) => {
  await page.goto("/fr/composer", { waitUntil: "load" });
  await expect(page.getByTestId("composer-launcher")).toHaveCount(0);
  await page.goto("/fr/connexion", { waitUntil: "load" });
  await expect(page.getByTestId("composer-launcher")).toHaveCount(0);
  await page.goto("/fr", { waitUntil: "load" });
  await expect(page.locator("#composer-title")).toHaveCount(0);
});

test("375 px : bouton rond sans texte visible, panneau plein écran, rien ne dépasse, au-dessus de la barre de réservation", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto("/fr", { waitUntil: "load" });
  const launcher = page.getByTestId("composer-launcher");
  const box = (await launcher.boundingBox())!;
  expect(box.width).toBeLessThanOrEqual(60);
  expect(box.x + box.width).toBeLessThanOrEqual(375);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);

  await launcher.click();
  const panel = (await page.getByRole("dialog").boundingBox())!;
  // The scrollbar gutter (up to 15 px) is not part of the fixed layer.
  expect(panel.width).toBeGreaterThanOrEqual(355);
  expect(panel.height).toBe(700);
  await page.keyboard.press("Escape");

  await page.goto("/fr/circuits", { waitUntil: "load" });
  const slug = (await page.locator('a[href*="/circuits/"]').first().getAttribute("href"))!;
  await page.goto(slug, { waitUntil: "load" });
  const bar = (await page.locator("div.fixed.inset-x-0.bottom-0.z-40").first().boundingBox())!;
  const l = (await page.getByTestId("composer-launcher").boundingBox())!;
  expect(l.y + l.height).toBeLessThanOrEqual(bar.y);
});

test("1280 px : panneau latéral de 440 px", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/fr", { waitUntil: "load" });
  await page.getByTestId("composer-launcher").click();
  const panel = (await page.getByRole("dialog").boundingBox())!;
  expect(panel.width).toBeLessThanOrEqual(440);
  expect(panel.width).toBeGreaterThan(400);
  expect(panel.x + panel.width).toBeGreaterThanOrEqual(1260);
});
