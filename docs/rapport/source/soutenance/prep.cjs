// 1) Extract the site's Tunisia map as a transparent PNG (computed styles inlined).
// 2) Crop screenshots to their content area. Photos are resized with sharp.
const { chromium } = require("C:/Users/USER/Desktop/projet exigence/node_modules/playwright-core");
const fs = require("fs");
const path = require("path");
const D = __dirname;
const OUT = path.join(D, "img");
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const b = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
  const c = await b.newContext({ viewport: { width: 1920, height: 1080 } });
  await c.addInitScript(() => sessionStorage.setItem("js-door-opened", "1"));
  const p = await c.newPage();
  await p.goto("http://localhost:3000/fr", { waitUntil: "networkidle", timeout: 180000 });
  const svg = await p.$eval("section[aria-labelledby=three-title] svg", (s) => {
    const clone = s.cloneNode(true);
    const src = s.querySelectorAll("*");
    const dst = clone.querySelectorAll("*");
    src.forEach((el, i) => {
      const cs = getComputedStyle(el);
      const t = dst[i];
      for (const prop of ["fill", "fill-opacity", "stroke", "stroke-opacity", "stroke-width", "opacity", "font-family", "font-size", "font-weight"]) {
        const v = cs.getPropertyValue(prop);
        if (v) t.style.setProperty(prop, v);
      }
      t.removeAttribute("class");
    });
    clone.setAttribute("width", "470");
    clone.setAttribute("height", "760");
    return clone.outerHTML;
  });
  const font = (f) => "file:///" + path.join(D, "fonts", f).replace(/\\/g, "/");
  const q = await b.newPage({ deviceScaleFactor: 3 });
  await q.setContent(`<!doctype html><html><head><style>
    @font-face { font-family: "Manrope"; src: url("${font("Manrope-Regular.ttf")}"); }
    @font-face { font-family: "Instrument Serif"; src: url("${font("InstrumentSerif-Regular.ttf")}"); }
    html,body{margin:0;background:transparent}
    text{font-family:"Manrope"} </style></head><body>${svg}</body></html>`);
  // Serif region names: computed font-family points at next/font's generated name; map it back.
  await q.evaluate(() => {
    document.querySelectorAll("text").forEach((t) => {
      const ff = t.style.getPropertyValue("font-family");
      t.style.setProperty("font-family", /serif|instrument/i.test(ff) && !/sans|manrope/i.test(ff) ? "Instrument Serif" : "Manrope");
    });
  });
  await q.evaluate(() => document.fonts.ready);
  await q.waitForTimeout(400);
  await (await q.$("svg")).screenshot({ path: path.join(OUT, "map.png"), omitBackground: true });
  await b.close();

})();
