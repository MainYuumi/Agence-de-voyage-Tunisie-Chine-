import sharp from "sharp";
import { expect, test } from "@playwright/test";
import { db, humanCheckDone, mails, resetLimits } from "../support/e2e";

/** The AI provider is the local stand-in AI_PROVIDER=fake (lib/ai/fake.ts): no network, no key. */
test.beforeEach(resetLimits);

test("composeur : une phrase devient un itinéraire réel, les curseurs recomposent, « Recevoir ce voyage » crée une demande sur-mesure", async ({ page }) => {
  await page.goto("/fr/composer", { waitUntil: "load" });
  await page.getByLabel("Décrivez le voyage dont vous rêvez").fill("8 jours calmes dans le désert, en octobre");
  await page.getByRole("button", { name: "Composer mon voyage" }).click();

  const days = page.locator('ol[aria-label="Votre itinéraire"] > li');
  await expect(days).toHaveCount(8);
  await expect(page.getByRole("heading", { name: "Votre itinéraire" })).toBeVisible();
  // Every stop belongs to a real circuit of the catalogue.
  const slugs = await page.locator('ol[aria-label="Votre itinéraire"] a[href*="/circuits/"]').evaluateAll((a) => a.map((x) => (x as HTMLAnchorElement).getAttribute("href")!.split("/").pop()!));
  const known = new Set((await db.tour.findMany({ select: { slug: true } })).map((t) => t.slug));
  for (const slug of slugs) expect(known.has(slug)).toBe(true);
  await expect(page.getByText("Une très bonne saison pour voyager en Tunisie.")).toBeVisible();

  const price = page.locator("#price-title + p");
  await expect(price).toContainText("€");
  const before = await price.textContent();

  // A slider recomposes at once, without calling the AI again (no rate-limit hit is recorded).
  const hits = await db.rateLimitHit.count();
  await page.getByText("Affiner mon voyage").click();
  await page.getByLabel("Durée").fill("5");
  await expect(days).toHaveCount(5);
  await expect.poll(() => price.textContent()).not.toBe(before);
  expect(await db.rateLimitHit.count()).toBe(hits);

  // Receive this trip: Turnstile + the usual limit, a tailor-made request filled in from the composition.
  await page.getByRole("button", { name: "Recevoir ce voyage" }).click();
  await page.getByLabel("Nom").fill("Zhao Lin");
  const email = `composeur.${Date.now()}@example.cn`;
  await page.getByLabel("Email").fill(email);
  await humanCheckDone(page);
  await page.getByRole("button", { name: "Envoyer ma demande" }).click();
  await expect(page.getByText("Demande envoyée")).toBeVisible();
  const request = await db.customRequest.findFirstOrThrow({ where: { email } });
  expect(request.message).toContain("Voyage composé sur le site");
  expect(request.message?.match(/^Jour \d+/gm)).toHaveLength(5);
  expect(request.flexibleDates).toBe(true);
  const [agency] = await mails((m) => m.subject.startsWith("[Jasmin Secret] Nouvelle demande") && m.replyTo === email);
  expect(agency.text).toContain("Voyage composé sur le site");
});

test("composeur : dix compositions par heure, la onzième est refusée", async ({ page }) => {
  await page.goto("/fr/composer", { waitUntil: "load" });
  const wish = page.getByLabel("Décrivez le voyage dont vous rêvez");
  for (let i = 0; i < 10; i++) {
    await wish.fill(`${3 + i} jours dans le sud`);
    await page.getByRole("button", { name: "Composer mon voyage" }).click();
    await expect(page.getByRole("button", { name: "Composer mon voyage" })).toBeEnabled();
  }
  expect(await db.rateLimitHit.count()).toBe(10);
  await wish.fill("5 jours dans le nord");
  await page.getByRole("button", { name: "Composer mon voyage" }).click();
  await expect(page.getByText("Vous avez déjà composé 10 voyages cette heure-ci.")).toBeVisible();
});

test("lanceur flottant : la phrase tapée dans le panneau est reprise par le composeur", async ({ page }) => {
  await page.goto("/fr", { waitUntil: "load" });
  await page.getByTestId("composer-launcher").click();
  await page.locator("#launcher-wish").fill("6 jours au bord de la mer, côte du Sahel");
  await page.getByRole("dialog").getByRole("button", { name: "Composer mon voyage" }).click();
  await expect(page).toHaveURL(/\/fr\/composer$/);
  await expect(page.getByRole("heading", { name: "Votre itinéraire" })).toBeVisible();
  // The sentence never travels in the address.
  expect(page.url()).not.toContain("mer");
});

test("recherche par photo : lieu probable (pas une certitude) et circuits proposés ; fichier invalide refusé", async ({ page }) => {
  await page.goto("/fr/recherche-photo", { waitUntil: "load" });
  const png = await sharp({ create: { width: 640, height: 480, channels: 3, background: "#d9b77e" } }).png().toBuffer();
  await page.locator("#photo-file").setInputFiles({ name: "dune.png", mimeType: "image/png", buffer: png });
  await expect(page.getByRole("heading", { name: "Lieu probable" })).toBeVisible();
  await expect(page.getByText("C’est une estimation de l’IA, pas une certitude.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Circuits correspondants" })).toBeVisible();
  expect(await page.locator('a[href*="/circuits/"]').count()).toBeGreaterThan(0);

  // The model is unsure (only "low" guesses): two or three clickable places, and the circuits follow the chosen place.
  await expect(page.getByText("Nous ne sommes pas certains")).toBeVisible();
  const choices = page.locator("button[aria-pressed]");
  expect(await choices.count()).toBeGreaterThanOrEqual(2);
  await choices.first().click();
  await expect(page.locator('button[aria-pressed="true"]')).toHaveCount(1);

  // Not an image: refused by the page, and by the API if called directly (bytes are checked, not the name).
  await page.locator("#photo-file").setInputFiles({ name: "x.png", mimeType: "image/png", buffer: Buffer.from("<svg onload=alert(1)>") });
  await expect(page.getByText("n’est pas une image JPEG, PNG ou WebP lisible")).toBeVisible();
  const res = await page.request.post("/api/ai/photo", { multipart: { photo: { name: "x.png", mimeType: "image/png", buffer: Buffer.from("%PDF-1.7 not an image") }, locale: "fr" } });
  expect(res.status()).toBe(400);
  expect(await res.json()).toEqual({ ok: false, error: "type" });
  const big = await page.request.post("/api/ai/photo", { multipart: { photo: { name: "big.jpg", mimeType: "image/jpeg", buffer: Buffer.alloc(5 * 1024 * 1024 + 1, 0xff) }, locale: "fr" } });
  expect(big.status()).toBe(413);
});

test("devis : le lien du module de réservation préremplit le formulaire sur-mesure et la demande arrive à l'agence avec le circuit", async ({ page }) => {
  // (Online booking is open on this server; the link is the one the "Demander un devis" button builds when payment keys are absent.)
  const tour = await db.tour.findFirstOrThrow({ where: { published: true }, select: { slug: true } });
  const date = new Date(Date.now() + 40 * 86_400_000).toISOString().slice(0, 10);
  await page.goto(`/fr/sur-mesure?tour=${tour.slug}&date=${date}&travelers=3&guide=1`, { waitUntil: "load" });
  await expect(page.locator("#startDate")).toHaveValue(date);
  await expect(page.locator("#endDate")).not.toHaveValue("");
  await page.getByRole("button", { name: "Suivant" }).click();
  await expect(page.locator("output").first()).toHaveText("3");
  await page.getByRole("button", { name: "Suivant" }).click();
  await page.getByText("Désert et bivouac").click();
  await page.getByRole("button", { name: "Suivant" }).click();
  await page.getByText("3 000 à 5 000 €").click();
  await page.getByRole("button", { name: "Suivant" }).click();
  const email = `devis.${Date.now()}@example.cn`;
  await page.locator("#name").fill("Visiteuse Devis");
  await page.locator("#email").fill(email);
  await expect(page.locator("#message")).toHaveValue(new RegExp(String.raw`\(${tour.slug}\)[\s\S]*3 voyageurs[\s\S]*guide mandarinophone`));
  await humanCheckDone(page);
  await page.getByRole("button", { name: "Envoyer ma demande" }).click();
  await expect(page.getByText("Demande envoyée")).toBeVisible();
  const [agency] = await mails((m) => m.subject.startsWith("[Jasmin Secret] Nouvelle demande") && m.replyTo === email);
  expect(agency.text).toContain(`(${tour.slug})`);
});
