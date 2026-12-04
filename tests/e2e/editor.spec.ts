import { expect, test, type Page } from "@playwright/test";
import { DEMO_ADMIN, db, resetLimits, signIn, totp } from "../support/e2e";

/** Sign in as the demo admin and complete the second-factor setup (the phase 4 gate in front of /admin). */
async function adminSession(page: Page) {
  await signIn(page, DEMO_ADMIN.email, DEMO_ADMIN.password, "/connexion?callbackUrl=/admin");
  await expect(page).toHaveURL(/\/admin\/2fa$/);
  const secret = ((await page.locator("p.font-mono").textContent()) ?? "").replace(/\s/g, "");
  await page.locator("#setup-code").fill(totp(secret));
  await page.getByRole("button", { name: /Activer/ }).click();
  await page.getByRole("button", { name: /continuer/ }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

const LANGS = [
  { tab: "中文", sfx: "Zh" },
  { tab: "FR", sfx: "Fr" },
  { tab: "EN", sfx: "En" },
] as const;

/** Fill every listed translatable field (ids like `title` or `days-0-title`) in the three language tabs. */
async function fillLanguages(page: Page, bases: string[], mark: string) {
  for (const { tab, sfx } of LANGS) {
    await page.getByRole("tab", { name: new RegExp(tab) }).click();
    for (const base of bases) await page.locator(`#${base}${sfx}`).fill(`${base} ${sfx} ${mark}`);
  }
}

async function pickFreePhoto(page: Page, nth = 0) {
  await page.getByRole("button", { name: "Choisir une photo" }).nth(nth).click();
  const free = page.locator("dialog[open] ul li button:not(:disabled)");
  await expect(free.first()).toBeVisible();
  await free.first().click();
  await expect(page.locator("dialog[open]")).toHaveCount(0);
}

/** Open a new-content form and type the French title until the slug is generated (proves hydration). */
async function startNew(page: Page, path: string, title: string) {
  await page.goto(path, { waitUntil: "load" });
  await page.getByRole("tab", { name: /FR/ }).click();
  await expect(async () => {
    await page.locator("#titleFr").fill(title);
    await expect(page.locator("#slug")).toHaveValue(/.+/, { timeout: 1500 });
  }).toPass();
  await expect(page.getByText("Disponible")).toBeVisible();
}

const save = async (page: Page) => page.keyboard.press("Control+s");
const status = (page: Page, value: "draft" | "published") => page.locator("select").first().selectOption(value);

test.beforeEach(async ({ page }) => {
  await resetLimits();
  await db.user.update({ where: { email: DEMO_ADMIN.email }, data: { totpSecret: null, totpEnabledAt: null, totpLastStep: null, backupCodes: { deleteMany: {} } } });
  await adminSession(page);
});

test("éditeur : article, brouillon puis publication, langue vide bloquée, suppression", async ({ page }) => {
  const mark = String(Date.now());
  await startNew(page, "/admin/journal/nouveau", `Article e2e ${mark}`);
  const slug = await page.locator("#slug").inputValue();
  expect(slug).toBe(`article-e2e-${mark}`);

  // Draft: only the French title, saved with Ctrl+S, redirected to the item.
  await save(page);
  await page.waitForURL(/\/admin\/journal\/c[a-z0-9]+\?saved=1$/);
  await expect(page.getByText("Enregistré.")).toBeVisible();
  const draft = await db.article.findUniqueOrThrow({ where: { slug } });
  expect(draft.published).toBe(false);

  // The language badges are incomplete, and publishing is refused.
  await expect(page.getByRole("tab", { name: /中文.*incomplet/ })).toBeVisible();
  await expect(page.locator("option[value=published]").first()).toBeDisabled();

  await fillLanguages(page, ["title", "excerpt", "body"], mark);
  await page.getByRole("tab", { name: /FR/ }).click();
  await page.locator("#bodyFr").fill("Un paragraphe **gras**.\n\n- un\n- deux");
  await expect(page.getByRole("tab", { name: /EN.*complet/ })).toBeVisible();
  await pickFreePhoto(page);
  await expect(page.locator("#coverCredit")).not.toHaveValue("");
  await page.locator("#author").selectOption({ index: 1 });
  await status(page, "published");
  await save(page);
  await expect.poll(async () => (await db.article.findUniqueOrThrow({ where: { slug } })).published).toBe(true);
  const saved = await db.article.findUniqueOrThrow({ where: { slug } });
  expect(saved.titleZh).toContain("Zh");
  expect(saved.coverImage).not.toBe("");

  // Published on the site, with the markdown rendered.
  const pub = await page.request.get(`/fr/journal/${slug}`);
  expect(pub.status()).toBe(200);
  expect(await pub.text()).toContain("<strong>gras</strong>");

  // Emptying a language blocks the save while published.
  await page.getByRole("tab", { name: /EN/ }).click();
  await page.locator("#bodyEn").fill("");
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByText(/Publication bloquée : EN incomplet/)).toBeVisible();
  expect((await db.article.findUniqueOrThrow({ where: { slug } })).bodyEn).toContain("body En");

  // Leaving with unsaved changes asks first (dismissed here), then delete with confirmation.
  page.once("dialog", (d) => void d.dismiss());
  await page.getByRole("link", { name: "Journal", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/journal\/c/);
  await page.getByRole("button", { name: "Supprimer", exact: true }).click();
  await page.locator("dialog[open]").getByRole("button", { name: /Supprimer définitivement/ }).click();
  await page.waitForURL(/\/admin\/journal$/);
  expect(await db.article.findUnique({ where: { slug } })).toBeNull();
});

test("éditeur : expérience, création publiée puis modification", async ({ page }) => {
  const mark = String(Date.now());
  await startNew(page, "/admin/experiences/nouveau", `Expérience e2e ${mark}`);
  await fillLanguages(page, ["title", "place", "description"], mark);
  // The slug follows the French title until it is edited by hand.
  const slug = await page.locator("#slug").inputValue();
  expect(slug).toBe(`title-fr-${mark}`);
  await pickFreePhoto(page);
  await status(page, "published");
  await save(page);
  await page.waitForURL(/\/admin\/experiences\/c[a-z0-9]+\?saved=1$/);
  const created = await db.experience.findUniqueOrThrow({ where: { slug } });
  expect(created.published).toBe(true);
  expect(created.placeEn).toContain("place En");
  expect(created.image).not.toBe("");

  await page.locator("#priceEur").fill("188");
  await expect(page.getByText("Modifications non enregistrées")).toBeVisible();
  await save(page);
  await expect.poll(async () => (await db.experience.findUniqueOrThrow({ where: { slug } })).priceEur).toBe(188);
  await expect(page.getByText("Modifications non enregistrées")).toHaveCount(0);

  await page.getByRole("button", { name: "Supprimer", exact: true }).click();
  await page.locator("dialog[open]").getByRole("button", { name: /Supprimer définitivement/ }).click();
  await page.waitForURL(/\/admin\/experiences$/);
  expect(await db.experience.findUnique({ where: { slug } })).toBeNull();
});

test("éditeur : circuit, programme, photo, publication puis suppression", async ({ page }) => {
  const mark = String(Date.now());
  await startNew(page, "/admin/circuits/nouveau", `Circuit e2e ${mark}`);
  await fillLanguages(page, ["title", "subtitle", "description", "whyLove", "included", "excluded", "accommodations"], mark);
  const slug = await page.locator("#slug").inputValue();
  expect(slug).toBe(`title-fr-${mark}`);
  await pickFreePhoto(page);

  await page.getByRole("button", { name: "Ajouter un jour" }).click();
  await page.locator("#days-0-place").fill("Douz");
  await fillLanguages(page, ["days-0-title", "days-0-description"], mark);
  await expect(page.getByText(/TND/).first()).toBeVisible();

  await status(page, "published");
  await save(page);
  await page.waitForURL(/\/admin\/circuits\/c[a-z0-9]+\?saved=1$/);
  const tour = await db.tour.findUniqueOrThrow({ where: { slug }, include: { days: true } });
  expect(tour.published).toBe(true);
  expect(tour.days).toHaveLength(1);
  expect(tour.days[0].titleZh).toContain("Zh");
  expect(tour.heroImage).not.toBe("");
  expect(tour.priceTnd).toBeGreaterThan(0);

  // Edit a translated field and the price, save again.
  await page.getByRole("tab", { name: /EN/ }).click();
  await page.locator("#titleEn").fill(`Edited ${mark}`);
  await save(page);
  await expect.poll(async () => (await db.tour.findUniqueOrThrow({ where: { slug } })).titleEn).toBe(`Edited ${mark}`);

  await page.getByRole("button", { name: "Supprimer", exact: true }).click();
  await page.locator("dialog[open]").getByRole("button", { name: /Supprimer définitivement/ }).click();
  await page.waitForURL(/\/admin\/circuits$/);
  expect(await db.tour.findUnique({ where: { slug } })).toBeNull();
});
