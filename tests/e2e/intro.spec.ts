import { expect, test, type Page } from "@playwright/test";

// The suite runs with reduced motion (no door); these tests play the door.
test.use({ reducedMotion: "no-preference" });

const door = (page: Page) => page.locator(".door-intro");
const skip = (page: Page) => page.getByRole("button", { name: "Passer" });

test("la porte s'affiche à la première arrivée, « Passer » la ferme sans changer l'adresse", async ({ page }) => {
  await page.goto("/fr", { waitUntil: "load" });
  await expect(door(page)).toHaveAttribute("data-phase", "closed");
  await skip(page).click();
  await expect(door(page)).toHaveAttribute("data-phase", "done");
  await expect(page).toHaveURL(/\/fr$/);
});

test("navigation interne : jamais de porte, et « Passer » ne peut pas annuler la navigation (clic Circuits puis Passer → /fr/circuits)", async ({ page }) => {
  await page.goto("/fr", { waitUntil: "load" });
  await skip(page).click();
  await expect(door(page)).toHaveAttribute("data-phase", "done");

  await page.getByRole("banner").getByRole("link", { name: "Circuits", exact: true }).first().click();
  // Even a click on « Passer » straight after (the button is inert once the door is done) leaves the navigation alone.
  await skip(page).click({ force: true, timeout: 1000 }).catch(() => undefined);
  await expect(page).toHaveURL(/\/fr\/circuits$/);
  await expect(door(page)).toHaveAttribute("data-phase", "done");
  expect(await page.evaluate(() => document.documentElement.getAttribute("data-intro"))).toBeNull();
});

test("une fois par session : ni après un rechargement, ni sur une autre page", async ({ page }) => {
  await page.goto("/fr", { waitUntil: "load" });
  await skip(page).click();
  await expect(door(page)).toHaveAttribute("data-phase", "done");
  await page.reload({ waitUntil: "load" });
  expect(await page.evaluate(() => document.documentElement.getAttribute("data-intro"))).toBeNull();
  await expect(door(page)).toHaveAttribute("data-phase", "done");
  await page.goto("/fr/circuits", { waitUntil: "load" });
  await expect(door(page)).toHaveAttribute("data-phase", "done");
});

test("mouvement réduit : pas de porte", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("http://localhost:3100/fr", { waitUntil: "load" });
  await expect(door(page)).toHaveAttribute("data-phase", "done");
  await context.close();
});
