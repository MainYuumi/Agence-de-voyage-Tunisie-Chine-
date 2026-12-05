import { expect, test } from "@playwright/test";

/**
 * The public site is a finished product: no trace of a demonstration, a university project, a stand-in or a
 * technical tool, in the three languages, even though the tests run with DEMO_MODE=true.
 */
const BANNED = /d[ée]monstration|\bd[ée]mo\b|\bdemo\b|projet universitaire|university project|高校|课程项目|fictif|fictitious|虚构|prototyp|原型|simul|模拟|factice|ethereal|演示|sandbox|\bnext\.?js\b|\bprisma\b|\btailwind\b|\bplaywright\b/i;
const PAGES = ["/", "/circuits", "/experiences", "/sur-mesure", "/journal", "/a-propos", "/faq", "/contact", "/mentions-legales", "/cgv", "/confidentialite", "/connexion", "/inscription", "/mot-de-passe-oublie"];

for (const prefix of ["", "/fr", "/en"]) {
  test(`aucune mention de démonstration, version ${prefix || "/zh"}`, async ({ page }) => {
    for (const path of PAGES) {
      const url = prefix + (path === "/" && prefix ? "" : path);
      const response = await page.goto(url || "/", { waitUntil: "load" });
      expect(response?.status(), url).toBe(200);
      const text = (await page.locator("body").allTextContents()).join(" ");
      const labels = (await page.locator("[aria-label], [alt], [title]").evaluateAll((els) => els.map((e) => `${e.getAttribute("aria-label")} ${e.getAttribute("alt")} ${e.getAttribute("title")}`))).join(" ");
      expect(text + " " + labels, url).not.toMatch(BANNED);
    }
  });
}

test("ni bandeau ni bouton de compte de démonstration", async ({ page }) => {
  await page.goto("/fr/connexion", { waitUntil: "load" });
  await expect(page.getByRole("button", { name: /compte de d/i })).toHaveCount(0);
  await expect(page.getByText(/aucune réservation réelle/i)).toHaveCount(0);
});
