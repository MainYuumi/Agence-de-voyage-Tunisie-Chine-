import { expect, test, type Page } from "@playwright/test";
import { db, resetLimits } from "../support/e2e";

/**
 * Phone layout: no public page may be wider than the screen. A page wider than its viewport makes Chrome on Android zoom
 * out (tiny text in a left column), so the check is made on a mobile-emulated 375 px screen, in the three languages.
 */
test.use({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
test.beforeEach(resetLimits);

/** Elements that stick out of the screen, outside a horizontal scroller (a strip the finger scrolls is fine). */
async function overflow(page: Page, width = 375) {
  return page.evaluate((w) => {
    const scroller = (el: Element) => {
      for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) {
        if (["auto", "scroll", "hidden", "clip"].includes(getComputedStyle(e).overflowX)) return true;
      }
      return false;
    };
    const wide: string[] = [];
    for (const el of document.querySelectorAll("body *")) {
      const cs = getComputedStyle(el);
      if (cs.position === "fixed" || cs.display === "none" || cs.visibility === "hidden") continue;
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.right > w + 1 && !scroller(el)) wide.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)} (droite ${Math.round(r.right)})`);
    }
    return { scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth, wide: wide.slice(0, 5) };
  }, width);
}

async function expectFits(page: Page, label: string, width = 375) {
  const o = await overflow(page, width);
  expect(o, `${label} déborde à ${width} px`).toMatchObject({ scrollWidth: width, innerWidth: width, wide: [] });
}

test("aucune page publique ne déborde à 375 px, dans les trois langues", async ({ page }) => {
  const tour = await db.tour.findFirstOrThrow({ where: { published: true }, select: { slug: true } });
  const article = await db.article.findFirstOrThrow({ where: { published: true }, select: { slug: true } });
  const paths = ["", "/circuits", `/circuits/${tour.slug}`, "/experiences", "/journal", `/journal/${article.slug}`, "/a-propos", "/faq", "/contact", "/sur-mesure", "/composer", "/recherche-photo", "/connexion", "/inscription", "/mentions-legales", "/cgv", "/confidentialite"];
  for (const prefix of ["", "/fr", "/en"]) {
    for (const path of paths) {
      const url = `${prefix}${path}` || "/";
      await page.goto(url, { waitUntil: "load" });
      await page.waitForTimeout(250);
      await expectFits(page, url);
    }
  }
});

test("chaque fiche circuit et le catalogue filtré tiennent dans l'écran à 375 px", async ({ page }) => {
  const tours = await db.tour.findMany({ where: { published: true }, select: { slug: true } });
  for (const prefix of ["", "/fr", "/en"]) {
    for (const { slug } of tours) {
      await page.goto(`${prefix}/circuits/${slug}`, { waitUntil: "load" });
      await expectFits(page, `${prefix}/circuits/${slug}`);
    }
    await page.goto(`${prefix}/circuits?season=snow`, { waitUntil: "load" });
    await page.waitForTimeout(250);
    await expectFits(page, `${prefix}/circuits?season=snow`);
  }
});

test("composeur : l'itinéraire, la carte, la frise des jours et le prix tiennent dans l'écran", async ({ page }) => {
  await page.goto("/fr/composer", { waitUntil: "load" });
  await page.getByLabel("Décrivez le voyage dont vous rêvez").fill("8 jours calmes dans le désert, en octobre");
  await page.getByRole("button", { name: "Composer mon voyage" }).click();
  await expect(page.locator('ol[aria-label="Votre itinéraire"] > li')).toHaveCount(8);
  await page.waitForTimeout(600);
  await expectFits(page, "/fr/composer (résultat)");
  // The compact ticket is pinned to the bottom of the screen while the full ticket is out of sight.
  await expect(page.getByTestId("ticket-bar").getByRole("button", { name: "Recevoir ce voyage" })).toBeVisible();
  await page.setViewportSize({ width: 360, height: 780 });
  await page.waitForTimeout(300);
  await expectFits(page, "/fr/composer (résultat)", 360);
});

test("360 px : accueil (carte), catalogue et fiches de chaque région, dans les trois langues", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  const slugs = ["chaambi-thala-sbeitla-neige", "kroumirie-forets-et-neige"];
  for (const prefix of ["", "/fr", "/en"]) {
    for (const path of ["", "/circuits", "/circuits?season=snow", "/circuits?region=SAHEL", ...slugs.map((s) => `/circuits/${s}`)]) {
      const url = `${prefix}${path}` || "/";
      await page.goto(url, { waitUntil: "load" });
      await page.waitForTimeout(250);
      await expectFits(page, url, 360);
    }
  }
});
