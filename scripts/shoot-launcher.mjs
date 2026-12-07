// Captures of the floating composer button, its invitation card and its panel (1440 and 375 px, fr and zh):
// node scripts/shoot-launcher.mjs <base>
import { chromium } from "@playwright/test";

const [base = "http://localhost:3100"] = process.argv.slice(2);
const b = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
for (const [w, h] of [[1440, 900], [375, 812]]) {
  for (const lang of ["fr", "zh"]) {
    const path = lang === "zh" ? "/" : `/${lang}`;
    const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: "no-preference", isMobile: w < 500, hasTouch: w < 500 });
    const p = await c.newPage();
    await p.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
    await p.goto(`${base}${path}`, { waitUntil: "load", timeout: 120000 });
    await p.addStyleTag({ content: ".door-intro { display: none !important }" }).catch(() => {});
    await p.waitForTimeout(2500);
    const clip = (box) => ({ x: Math.max(0, box.x - 340), y: Math.max(0, box.y - 160), width: Math.min(w, box.width + 380), height: Math.min(h, box.height + 200) });
    const l = p.getByTestId("composer-launcher");
    await p.screenshot({ path: `docs/screenshots/launcher/button-${lang}-${w}.png` });
    if (w > 500) {
      await l.hover();
      await p.waitForTimeout(800);
      await p.screenshot({ path: `docs/screenshots/launcher/button-hover-${lang}-${w}.png`, clip: clip(await l.boundingBox()) });
      await p.mouse.move(10, 10);
    }
    await p.waitForSelector("[data-testid=launcher-card]", { timeout: 9000 });
    await p.waitForTimeout(700);
    await p.screenshot({ path: `docs/screenshots/launcher/card-${lang}-${w}.png`, clip: clip(await l.boundingBox()) });
    await l.click();
    await p.waitForTimeout(450);
    if (lang === "fr") await p.screenshot({ path: `docs/screenshots/launcher/panel-opening-${lang}-${w}.png` });
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `docs/screenshots/launcher/panel-${lang}-${w}.png` });
    if (lang === "fr") {
      await p.locator("#launcher-wish").fill("Huit jours entre désert et oasis, en octobre");
      await p.waitForTimeout(300);
      await p.screenshot({ path: `docs/screenshots/launcher/panel-filled-${lang}-${w}.png` });
    }
    await c.close();
  }
}
await b.close();
