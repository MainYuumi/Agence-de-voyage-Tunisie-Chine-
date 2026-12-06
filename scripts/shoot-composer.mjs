// Captures of /composer (initial and result) at 375 and 1440 px: node scripts/shoot-composer.mjs <base> <prefix> (e.g. before / after)
import { chromium } from "@playwright/test";

const [base = "http://localhost:3000", prefix = "after", wish = "Huit jours entre désert et oasis, rythme tranquille, en octobre"] = process.argv.slice(2);
const b = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
for (const [w, h] of [[375, 812], [1440, 900]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce", isMobile: w < 500, hasTouch: w < 500 });
  const p = await c.newPage();
  await p.goto(`${base}/fr/composer`, { waitUntil: "load", timeout: 120000 });
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `docs/screenshots/composer/${prefix}-initial-${w}.png`, fullPage: true });
  await p.evaluate((t) => sessionStorage.setItem("composer:wish", t), wish);
  await p.reload({ waitUntil: "load" });
  await p.waitForSelector("#plan-title", { timeout: 60000 }).catch(() => {});
  await p.waitForTimeout(2500);
  await p.screenshot({ path: `docs/screenshots/composer/${prefix}-result-${w}.png`, fullPage: true });
  await c.close();
}
await b.close();
