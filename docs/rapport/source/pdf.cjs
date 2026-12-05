const { chromium } = require(process.argv[2] + "/node_modules/playwright-core");
const dir = process.argv[3], out = process.argv[4];
(async () => {
  const b = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
  const p = await b.newPage();
  await p.goto("file:///" + dir + "/rapport.html", { waitUntil: "load" });
  await p.evaluate(() => document.fonts.ready);
  // Overflow check: content of each page must end above its footer.
  const rep = await p.evaluate(() => [...document.querySelectorAll(".page")].map((pg, i) => {
    const ftr = pg.querySelector(".ftr"); const limit = ftr ? ftr.getBoundingClientRect().top : pg.getBoundingClientRect().bottom - 20;
    let max = 0; for (const el of pg.children) { if (el.classList.contains("ftr") || el.classList.contains("hdr") || getComputedStyle(el).position === "absolute") continue; max = Math.max(max, el.getBoundingClientRect().bottom); }
    return `${i + 1}: free ${Math.round(limit - max)}px`;
  }));
  console.log(rep.join(" | "));
  await p.pdf({ path: out, format: "A4", printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
  await b.close();
})();
