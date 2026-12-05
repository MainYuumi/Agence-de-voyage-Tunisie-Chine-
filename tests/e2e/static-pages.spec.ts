import { expect, test } from "@playwright/test";
import { DEMO_CLIENT, resetLimits, signIn } from "../support/e2e";

/**
 * Public pages are built once and cached for everyone: what depends on the visitor (header, forms,
 * heart on a tour, catalogue filters) is settled in the browser.
 */
test.describe("pages publiques en cache", () => {
  test.beforeEach(resetLimits);

  test("catalogue : filtres et tri appliqués dans le navigateur, adresse partageable", async ({ page }) => {
    await page.goto("/fr/circuits", { waitUntil: "load" });
    const rows = page.locator("main ol > li");
    const all = await rows.count();
    expect(all).toBeGreaterThan(3);

    // Every row shows its photo (a collapsed picture box was once left empty).
    const box = await rows.first().locator("img").first().boundingBox();
    expect(box?.height ?? 0).toBeGreaterThan(100);

    await page.locator("#filter-region").selectOption("NORD");
    await expect(page).toHaveURL(/\/fr\/circuits\?region=NORD$/);
    const north = await rows.count();
    expect(north).toBeGreaterThan(0);
    expect(north).toBeLessThan(all);

    // The same address, opened afresh, gives the same list.
    await page.goto("/fr/circuits?region=NORD", { waitUntil: "load" });
    await expect(page.locator("#filter-region")).toHaveValue("NORD");
    await expect(rows).toHaveCount(north);

    await page.locator("#filter-sort").selectOption("price-asc");
    const first = await rows.first().getByRole("heading").textContent();
    await page.locator("#filter-sort").selectOption("price-desc");
    expect(await rows.first().getByRole("heading").textContent()).not.toBe(first);

    // Nothing matches: the empty state, with a way back.
    await page.goto("/fr/circuits", { waitUntil: "load" });
    await page.locator("#filter-region").selectOption("NORD");
    await page.locator("#filter-duration").selectOption("long");
    await page.locator("#filter-budget").selectOption("low");
    await expect(page.getByRole("heading", { name: /Aucun circuit ne correspond/ })).toBeVisible();
  });

  test("visiteur connecté : en-tête et formulaire de contact reconnaissent le compte, sans que la page soit propre à lui", async ({ page, context }) => {
    // Anonymous: the cached page offers the sign-in link and an empty form.
    await page.goto("/fr/contact", { waitUntil: "load" });
    await expect(page.locator("header").getByRole("link", { name: "Se connecter" }).first()).toBeVisible();
    await expect(page.locator('input[name="email"]')).toHaveValue("");

    expect(await signIn(page, DEMO_CLIENT.email, DEMO_CLIENT.password)).toBe("");
    await page.goto("/fr/contact", { waitUntil: "load" });
    await expect(page.locator('input[name="email"]')).toHaveValue(DEMO_CLIENT.email);
    await expect(page.locator("header").getByRole("link", { name: "Mon compte" }).first()).toBeVisible();

    // Signed out again: the same cached page is anonymous once more.
    await context.clearCookies();
    await page.goto("/fr/contact", { waitUntil: "load" });
    await expect(page.locator("header").getByRole("link", { name: "Se connecter" }).first()).toBeVisible();
    await expect(page.locator('input[name="email"]')).toHaveValue("");
  });

  test("circuit : le coeur des favoris reflète le compte connecté", async ({ page }) => {
    const path = "/fr/circuits/kroumirie-forets-et-neige";
    await page.goto(path, { waitUntil: "load" });
    const heart = page.locator("main").getByRole("button", { name: /favoris|souhaits|sauvegard/i }).first();
    await expect(heart).toBeVisible();
    await expect(heart).not.toHaveAttribute("aria-pressed", /.*/);

    expect(await signIn(page, DEMO_CLIENT.email, DEMO_CLIENT.password)).toBe("");
    await page.goto(path, { waitUntil: "load" });
    await expect(page.locator("main button[aria-pressed]").first()).toBeVisible();
  });

  test("pages personnelles jamais servies depuis le cache : compte et connexion", async ({ request }) => {
    const compte = await request.get("/fr/compte", { maxRedirects: 0 });
    expect(compte.status()).toBe(307);
    const connexion = await request.get("/fr/connexion");
    expect(connexion.headers()["cache-control"]).toMatch(/no-cache|private|no-store/);
    const home = await request.get("/fr");
    expect(home.headers()["x-nextjs-cache"]).toMatch(/HIT|STALE/);
  });
});
