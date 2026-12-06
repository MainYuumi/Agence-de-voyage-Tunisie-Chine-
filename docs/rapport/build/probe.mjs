import { chromium } from "../../../node_modules/playwright/index.mjs";
const b = await chromium.launch({ channel: "msedge" });
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, locale: "fr-FR", reducedMotion: "reduce" })).newPage();
const errs = []; p.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 200))); p.on("pageerror", (e) => errs.push("PAGEERR " + e.message.slice(0, 200)));
for (const path of ["/fr/circuits", "/circuits", "/fr"]) {
  await p.goto("https://agence-de-voyage-tunisie-chine.vercel.app" + path, { waitUntil: "load" });
  await p.waitForTimeout(4000);
  const n = await p.locator('a[href*="/circuits/"]').count();
  const empty = await p.getByText("Aucun circuit").count();
  console.log(path, "links:", n, "empty:", empty);
}
console.log(errs.join("\n"));
const html = await (await fetch("https://agence-de-voyage-tunisie-chine.vercel.app/fr/circuits")).text();
console.log("static html has circuits links:", (html.match(/\/circuits\/[a-z0-9-]+/g) || []).length, "len", html.length);
await b.close();
