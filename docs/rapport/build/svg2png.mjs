import { chromium } from "../../../node_modules/playwright/index.mjs";
import fs from "node:fs";
const jobs = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const b = await chromium.launch({ channel: "msedge" });
for (const j of jobs) {
  const p = await b.newPage({ viewport: { width: j.w, height: j.h }, deviceScaleFactor: 2 });
  await p.setContent(`<html><body style="margin:0">${fs.readFileSync(j.svg, "utf8")}</body></html>`);
  await p.screenshot({ path: j.png, clip: { x: 0, y: 0, width: j.w, height: j.h } });
  await p.close();
}
await b.close();
