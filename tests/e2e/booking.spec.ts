import { expect, test } from "@playwright/test";
import { DEMO_CLIENT, dateIn, db, mails, resetLimits, signIn } from "../support/e2e";

test.beforeEach(resetLimits);

test("réservation avec paiement simulé : confirmée, montants en euros et en dinars, emails au client et à l'agence", async ({ page }) => {
  await signIn(page, DEMO_CLIENT.email, DEMO_CLIENT.password);
  await page.goto(`/fr/reservation?tour=sahara-prive-douz&date=${dateIn(60)}&travelers=2&guide=1&singles=1`, { waitUntil: "load" });

  // Terms not accepted: refused on the page.
  await page.locator('form button[type="submit"]').click();
  await expect(page.locator("#confirm-error")).toBeVisible();
  await page.locator('form input[type="checkbox"]').check();
  await page.locator('form button[type="submit"]').click();
  await page.waitForURL(/\/paiement/);
  const reference = page.url().match(/JS-\d{4}-[A-Z0-9]{6}/)?.[0] ?? "";

  const booking = await db.booking.findUniqueOrThrow({ where: { reference }, include: { tour: true, options: true, payment: true } });
  expect(booking.status).toBe("PENDING");
  expect(booking.baseTnd).toBe(booking.tour.priceTnd * 2);
  expect(booking.totalTnd).toBe(booking.baseTnd + booking.options.reduce((sum, o) => sum + o.totalTnd, 0));
  expect(booking.payment?.amountTnd).toBe(booking.totalTnd);

  await page.locator("label", { hasText: "Carte bancaire" }).click();
  await page.getByRole("button", { name: /^Payer / }).click();
  await page.waitForURL(/\/confirmation/);
  await expect(page.getByText(reference).first()).toBeVisible();

  const paid = await db.booking.findUniqueOrThrow({ where: { reference }, include: { payment: true } });
  expect(paid.status).toBe("CONFIRMED");
  expect(paid.payment).toMatchObject({ status: "SUCCEEDED", provider: "SIMULATED", method: "CARD" });

  await mails((m) => m.subject.startsWith(`[Jasmin Secret] Nouvelle réservation ${reference}`));
  const [client] = await mails((m) => m.to === DEMO_CLIENT.email && m.subject.includes(reference));
  // Nothing in dinars, and no mention of a test or a simulation in the customer's email.
  expect(client.text).not.toContain("TND");
  expect(client.text).not.toMatch(/simul|démo|test/i);
});

test("réservation : une date hors des limites est refusée", async ({ page }) => {
  await signIn(page, DEMO_CLIENT.email, DEMO_CLIENT.password);
  await page.goto(`/fr/reservation?tour=sahara-prive-douz&date=${dateIn(800)}&travelers=2`, { waitUntil: "load" });
  await expect(page.getByRole("heading", { name: "Ce circuit ou ces dates ne sont plus disponibles." })).toBeVisible();
  await page.goto(`/fr/reservation?tour=sahara-prive-douz&date=${dateIn(-3)}&travelers=2`, { waitUntil: "load" });
  await expect(page.getByRole("heading", { name: "Ce circuit ou ces dates ne sont plus disponibles." })).toBeVisible();
});

test("réservation : sans connexion, renvoi vers la page de connexion", async ({ page }) => {
  await page.goto(`/fr/reservation?tour=sahara-prive-douz&date=${dateIn(60)}&travelers=2`);
  await expect(page).toHaveURL(/\/fr\/connexion\?callbackUrl=/);
});
