import sharp from "sharp";
import { expect, test } from "@playwright/test";
import { resetLimits } from "../support/e2e";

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
    await expect(launcher).toHaveAccessibleName(new RegExp(`^${name}`));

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
  expect(box.width).toBeLessThanOrEqual(64);
  expect(box.x + box.width).toBeLessThanOrEqual(375);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);

  await launcher.click();
  const panel = (await page.getByRole("dialog").boundingBox())!;
  // The scrollbar gutter (up to 15 px) is not part of the fixed layer.
  expect(panel.width).toBeGreaterThanOrEqual(355);
  expect(panel.height).toBeGreaterThan(600); // feuille du bas : 92 % de la hauteur
  await page.keyboard.press("Escape");

  await page.goto("/fr/circuits", { waitUntil: "load" });
  const slug = (await page.locator('a[href*="/circuits/"]').first().getAttribute("href"))!;
  await page.goto(slug, { waitUntil: "load" });
  const bar = (await page.locator("div.fixed.inset-x-0.bottom-0.z-40").first().boundingBox())!;
  const l = (await page.getByTestId("composer-launcher").boundingBox())!;
  expect(l.y + l.height).toBeLessThanOrEqual(bar.y);
});

test("1280 px : panneau latéral de 480 px", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/fr", { waitUntil: "load" });
  await page.getByTestId("composer-launcher").click();
  const panel = (await page.getByRole("dialog").boundingBox())!;
  expect(panel.width).toBe(480);
  expect(panel.x + panel.width).toBeGreaterThanOrEqual(1260);
});

test("panneau : photo en arche avec crédit, suggestions, indication tant que le texte est court, ligne de confiance, carte photo", async ({ page }) => {
  await page.goto("/fr", { waitUntil: "load" });
  await page.getByTestId("composer-launcher").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: "Décrivez le voyage dont vous rêvez" })).toBeVisible();
  await expect(dialog.getByText(/Photo : Cimoi/)).toBeVisible();
  await expect(dialog.getByText(/Itinéraire et prix issus de nos \d+ circuits réels/)).toBeVisible();
  await expect(dialog.getByRole("button", { name: /Une photo vous inspire/ })).toBeVisible();

  // Short text: the button stays blue (only softened) and the hint appears; nothing is sent.
  const send = dialog.getByRole("button", { name: "Composer mon voyage" });
  await expect(dialog.getByText("Encore quelques mots…")).toBeVisible();
  await expect(send).toHaveAttribute("aria-disabled", "true");
  await send.click({ force: true });
  await expect(page).toHaveURL(/\/fr$/);

  // A suggestion fills the field.
  await dialog.getByRole("button", { name: "Neige en Kroumirie, en famille" }).click();
  await expect(dialog.locator("textarea")).toHaveValue("Neige en Kroumirie, en famille");
  await expect(send).toHaveAttribute("aria-disabled", "false");
  await expect(dialog.getByText("Encore quelques mots…")).toHaveCount(0);
});

test("carte d'invitation : après 6 s, une seule fois par visite, plus jamais une fois fermée", async ({ page }) => {
  await page.clock.install();
  await page.goto("/fr", { waitUntil: "load" });
  await page.clock.runFor(5000);
  await expect(page.getByTestId("launcher-card")).toHaveCount(0);
  await page.clock.runFor(1500);
  const card = page.getByTestId("launcher-card");
  await expect(card).toContainText("Une phrase suffit. Nous composons votre voyage.");

  // Same visit, another page: not shown again.
  await page.getByRole("button", { name: "Fermer l’invitation" }).click();
  await expect(card).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("composer-launcher:card-closed"))).toBe("1");
  await page.evaluate(() => sessionStorage.clear());
  await page.reload({ waitUntil: "load" });
  await page.clock.runFor(8000);
  await expect(page.getByTestId("launcher-card")).toHaveCount(0);
});

test("carte d'invitation : montrée une seule fois par visite même si elle n'est pas fermée", async ({ page }) => {
  await page.clock.install();
  await page.goto("/fr", { waitUntil: "load" });
  await page.clock.runFor(6500);
  await expect(page.getByTestId("launcher-card")).toBeVisible();
  await page.reload({ waitUntil: "load" });
  await page.clock.runFor(8000);
  await expect(page.getByTestId("launcher-card")).toHaveCount(0);
});

test("au survol les deux battants s'entrouvrent (mouvement autorisé)", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/fr", { waitUntil: "load" });
  const leaf = page.locator(".launcher-leaf-l");
  expect(await leaf.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
  await page.getByTestId("composer-launcher").hover();
  await expect.poll(() => leaf.evaluate((el) => getComputedStyle(el).transform)).not.toBe("none");
});

test("mouvement réduit : aucune animation (halo, battants, carte)", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/fr", { waitUntil: "load" });
  const launcher = page.getByTestId("composer-launcher");
  expect(await launcher.evaluate((el) => getComputedStyle(el, "::after").animationName)).toBe("none");
  await launcher.hover();
  expect(await page.locator(".launcher-leaf-l").evaluate((el) => getComputedStyle(el).transform)).toBe("none");
  await launcher.click();
  await expect(page.locator(".launcher-doors")).toBeHidden();
});

test("bouton : arche de 216 px sur ordinateur, arche compacte de 64 px sur téléphone", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/fr", { waitUntil: "load" });
  expect((await page.getByTestId("composer-launcher").boundingBox())!.width).toBe(216);
  await page.setViewportSize({ width: 375, height: 700 });
  expect((await page.getByTestId("composer-launcher").boundingBox())!.width).toBe(64);
});

/** Recherche par photo dans le panneau. Faux fournisseur (lib/ai/fake.ts) : la largeur de l'image désigne la réponse. */
const png = (width: number) => sharp({ create: { width, height: 400, channels: 3, background: "#d9b77e" } }).png().toBuffer();

async function openPhotoStep(page: import("@playwright/test").Page) {
  await page.goto("/fr", { waitUntil: "load" });
  await page.getByTestId("composer-launcher").click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: /Une photo vous inspire/ }).click();
  await expect(dialog.getByTestId("launcher-photo")).toBeVisible();
  return dialog;
}

test.describe("recherche par photo dans le panneau", () => {
  test.beforeEach(resetLimits);

  test("photo connue : lieu, région, confiance, autres lieux ; les circuits qui y passent s'ouvrent dans le catalogue", async ({ page }) => {
    const dialog = await openPhotoStep(page);
    await expect(dialog.getByText("5 Mo")).toHaveCount(0);
    await expect(dialog.getByText(/jamais conservée/)).toBeVisible();
    await dialog.locator("#launcher-photo-file").setInputFiles({ name: "douz.png", mimeType: "image/png", buffer: await png(600) });
    await expect(dialog.getByRole("button", { name: "Trouver ce lieu" })).toBeVisible();
    await dialog.getByRole("button", { name: "Trouver ce lieu" }).click();

    await expect(dialog.getByRole("heading", { name: "Lieu probable" })).toBeVisible();
    await expect(dialog.getByTestId("photo-place")).toHaveText("Douz");
    await expect(dialog.getByText(/Sud · très probable/)).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Tozeur" })).toBeVisible();
    // The page is still the home page: nothing was left.
    await expect(page).toHaveURL(/\/fr$/);

    await dialog.getByRole("button", { name: /Voir les circuits qui passent par Douz/ }).click();
    await expect(page).toHaveURL(/\/fr\/(circuits\?circuits=.+&lieu=Douz|circuits\/[a-z0-9-]+)$/);
    if (page.url().includes("lieu=")) await expect(page.getByTestId("place-banner")).toContainText("Douz");
  });

  test("un autre lieu proposé devient le lieu probable ; « Retour » ramène au champ sans fermer le panneau", async ({ page }) => {
    const dialog = await openPhotoStep(page);
    await dialog.locator("#launcher-photo-file").setInputFiles({ name: "douz.png", mimeType: "image/png", buffer: await png(600) });
    await dialog.getByRole("button", { name: "Trouver ce lieu" }).click();
    await dialog.getByRole("button", { name: "Tozeur" }).click();
    await expect(dialog.getByTestId("photo-place")).toHaveText("Tozeur");

    await dialog.getByRole("button", { name: "Retour" }).click();
    await expect(dialog.locator("textarea")).toBeFocused();
    await expect(dialog).toBeVisible();
  });

  test("aucun circuit ne passe par le lieu : on le dit et on propose les plus proches", async ({ page }) => {
    const dialog = await openPhotoStep(page);
    await dialog.locator("#launcher-photo-file").setInputFiles({ name: "thuburbo.png", mimeType: "image/png", buffer: await png(601) });
    await dialog.getByRole("button", { name: "Trouver ce lieu" }).click();
    await expect(dialog.getByTestId("photo-place")).toHaveText("Thuburbo Majus");
    await expect(dialog.getByTestId("photo-no-tour")).toContainText("Aucun de nos circuits ne passe par Thuburbo Majus");
    await expect(dialog.getByRole("button", { name: /Voir les circuits qui passent par/ })).toHaveCount(0);
    expect(await dialog.locator("ul button.link-line").count()).toBeGreaterThan(0);
  });

  test("photo non reconnue : message clair, et on peut recommencer", async ({ page }) => {
    const dialog = await openPhotoStep(page);
    await dialog.locator("#launcher-photo-file").setInputFiles({ name: "x.png", mimeType: "image/png", buffer: await png(602) });
    await dialog.getByRole("button", { name: "Trouver ce lieu" }).click();
    await expect(dialog.getByTestId("photo-unknown")).toContainText("Nous n’avons pas reconnu ce lieu");
    await dialog.getByRole("button", { name: "Essayer une autre photo" }).click();
    await expect(dialog.locator("#launcher-photo-file")).toBeAttached();
  });

  test("format refusé, photo trop lourde, image illisible : message dans le panneau", async ({ page }) => {
    const dialog = await openPhotoStep(page);
    await dialog.locator("#launcher-photo-file").setInputFiles({ name: "x.gif", mimeType: "image/gif", buffer: Buffer.from("GIF89a") });
    await expect(dialog.getByRole("alert")).toContainText("n’est pas une image JPEG, PNG ou WebP");

    await dialog.locator("#launcher-photo-file").setInputFiles({ name: "big.jpg", mimeType: "image/jpeg", buffer: Buffer.alloc(8 * 1024 * 1024 + 1, 0xff) });
    await expect(dialog.getByRole("alert")).toContainText("dépasse 8 Mo");

    // Right type, not an image: the analysis fails and "Réessayer" is offered.
    await dialog.locator("#launcher-photo-file").setInputFiles({ name: "fake.png", mimeType: "image/png", buffer: Buffer.from("<svg onload=alert(1)>") });
    await dialog.getByRole("button", { name: "Trouver ce lieu" }).click();
    await expect(dialog.getByRole("alert")).toContainText("n’est pas une image JPEG, PNG ou WebP");
    await expect(dialog.getByRole("button", { name: "Réessayer" })).toBeVisible();
  });

  test("la page /recherche-photo reste accessible par son lien direct", async ({ page }) => {
    await page.goto("/fr/recherche-photo", { waitUntil: "load" });
    await expect(page.locator("#photo-file")).toBeAttached();
  });
});
