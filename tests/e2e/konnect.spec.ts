import { expect, test, type Page } from "@playwright/test";
import { DEMO_CLIENT, KONNECT_URL, MOCK_URL, dateIn, db, mails, resetLimits, signIn } from "../support/e2e";

/** Runs on the server whose Konnect API is the local stand-in (tests/support/konnect-mock.ts). */
type MockPayment = { id: string; status: string; amount: number; token: string; orderId: string; webhook: string; body: Record<string, unknown> };

const mock = async <T>(path: string, init?: RequestInit) => (await fetch(MOCK_URL + path, init)).json() as Promise<T>;
const mockPayment = async (orderId: string) => (await mock<{ payments: MockPayment[] }>("/__state")).payments.filter((p) => p.orderId === orderId);
const setMock = (id: string, patch: Partial<MockPayment>) => mock(`/__control/${id}`, { method: "POST", body: JSON.stringify(patch) });
const webhook = async (ref: string) => (await fetch(`${KONNECT_URL}/api/konnect/webhook?payment_ref=${encodeURIComponent(ref)}`, { headers: { Accept: "application/json" } })).json() as Promise<{ state: string }>;
const status = async (reference: string) => (await db.booking.findUniqueOrThrow({ where: { reference } })).status;
const payButton = (page: Page) => page.getByRole("button", { name: /Payer .* sur Konnect/ });

async function newBooking(page: Page, query: string) {
  await page.goto(`/fr/reservation?${query}`, { waitUntil: "load" });
  await page.locator('form input[type="checkbox"]').check();
  await page.locator('form button[type="submit"]').click();
  await page.waitForURL(/\/paiement/);
  return page.url().match(/JS-\d{4}-[A-Z0-9]{6}/)?.[0] ?? "";
}

test.beforeEach(async ({ page }) => {
  await resetLimits();
  await signIn(page, DEMO_CLIENT.email, DEMO_CLIENT.password);
});

test("Konnect : échec puis succès, confirmé une seule fois malgré les webhooks répétés", async ({ page }) => {
  const reference = await newBooking(page, `tour=sahara-prive-douz&date=${dateIn(60)}&travelers=2&guide=1&singles=1&cuisine=1`);
  const booking = await db.booking.findUniqueOrThrow({ where: { reference } });
  await expect(page.locator("main")).toContainText("Montant débité en dinars");
  await expect(page.locator("main")).not.toContainText(/environnement de test|sandbox|simul/i);
  await expect(page.locator('input[name="method"]')).toHaveCount(0);

  // The link is created by the server: amount in millimes, TND, order = reference, webhook in the page's language.
  await payButton(page).click();
  await page.waitForURL((u) => u.href.startsWith(MOCK_URL));
  const [payment] = await mockPayment(reference);
  expect(payment).toMatchObject({ amount: booking.totalTnd, token: "TND", webhook: `${KONNECT_URL}/api/konnect/webhook/fr` });
  expect(payment.body).toMatchObject({ receiverWalletId: "e2e-konnect-wallet", type: "immediate" });
  expect((await db.payment.findUniqueOrThrow({ where: { bookingId: booking.id } })).providerRef).toBe(payment.id);

  // Failure: back on the payment page through the webhook, nothing confirmed.
  await page.locator("#pay-ko").click();
  await page.waitForURL(new RegExp(`/fr/reservation/${reference}/paiement\\?retour=1`));
  expect(await status(reference)).toBe("PENDING");
  const retry = page.getByRole("button", { name: "Réessayer le paiement" });
  await expect(retry).toBeVisible({ timeout: 45_000 });

  // Retry: the link still valid is reused; success.
  await retry.click();
  await page.waitForURL((u) => u.href.startsWith(MOCK_URL));
  expect(await mockPayment(reference)).toHaveLength(1);
  await page.locator("#pay-ok").click();
  await page.waitForURL(new RegExp(`/fr/reservation/${reference}/confirmation`));

  const paid = await db.booking.findUniqueOrThrow({ where: { reference }, include: { payment: true } });
  expect(paid.status).toBe("CONFIRMED");
  expect(paid.payment).toMatchObject({ status: "SUCCEEDED", provider: "KONNECT", transactionId: payment.id });

  // Two concurrent webhooks + the browser return, then a replay: one set of emails.
  expect((await webhook(payment.id)).state).toBe("paid");
  await mails((m) => m.subject.includes(reference), 2);
  await page.waitForTimeout(3000);
  const sent = await mails((m) => m.subject.includes(reference), 2);
  expect(sent).toHaveLength(2);
  const client = sent.find((m) => m.to === DEMO_CLIENT.email);
  expect(client?.text).toContain("TND");
});

test("Konnect : webhook inconnu, montant ou devise différents, paiement en attente, retour sans webhook", async ({ page }) => {
  expect((await webhook("0123456789abcdef01234567")).state).toBe("unknown");
  expect((await webhook("<script>")).state).toBe("unknown");

  const reference = await newBooking(page, `tour=oasis-de-montagne&date=${dateIn(90)}&travelers=1`);
  await payButton(page).click();
  await page.waitForURL((u) => u.href.startsWith(MOCK_URL));
  const [p] = await mockPayment(reference);

  await setMock(p.id, { status: "completed", amount: p.amount - 1000 });
  expect((await webhook(p.id)).state).toBe("mismatch");
  await setMock(p.id, { amount: p.amount, token: "EUR" });
  expect((await webhook(p.id)).state).toBe("mismatch");
  await setMock(p.id, { status: "pending", token: "TND" });
  expect((await webhook(p.id)).state).toBe("pending");
  expect(await status(reference)).toBe("PENDING");

  // The webhook never came: the return page asks Konnect itself.
  await page.goto(`/fr/reservation/${reference}/paiement?retour=1`, { waitUntil: "load" });
  await expect(page).toHaveURL(/paiement\?retour=1/);
  await setMock(p.id, { status: "completed" });
  await page.goto(`/fr/reservation/${reference}/paiement?retour=1`);
  await page.waitForURL(/\/confirmation/);
  expect(await status(reference)).toBe("CONFIRMED");
});

test("Konnect indisponible : message d'erreur, la réservation reste en attente", async ({ page }) => {
  const reference = await newBooking(page, `tour=oasis-de-montagne&date=${dateIn(120)}&travelers=1`);
  await mock("/__fail-init", { method: "POST" });
  await payButton(page).click();
  await expect(page.locator("main [role='alert']").filter({ hasText: "indisponible" })).toBeVisible();
  expect(await status(reference)).toBe("PENDING");
});

test("sans clé d'IA : composeur et recherche par photo n'existent pas (404, ni lien, ni section d'accueil)", async ({ page }) => {
  expect((await page.request.get("/fr/composer")).status()).toBe(404);
  expect((await page.request.get("/fr/recherche-photo")).status()).toBe(404);
  expect((await page.request.post("/api/ai/photo", { multipart: { locale: "fr" } })).status()).toBe(404);
  await page.goto("/fr", { waitUntil: "load" });
  await expect(page.locator("#home-wish")).toHaveCount(0);
  await expect(page.locator('a[href="/fr/composer"]')).toHaveCount(0);
});
