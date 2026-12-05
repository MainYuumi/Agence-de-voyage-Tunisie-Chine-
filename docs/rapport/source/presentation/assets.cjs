const P = process.argv[2], SRC = process.argv[3], OUT = process.argv[4];
const { chromium } = require(P + "/node_modules/playwright-core");
const sharp = require(P + "/node_modules/sharp");
const React = require("react"); const { renderToStaticMarkup } = require("react-dom/server");
const lu = require("react-icons/lu");
(async () => {
  // Diagrams at high resolution.
  const b = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
  const pg = await b.newPage({ deviceScaleFactor: 2.5 });
  for (const f of ["usecase", "architecture", "seq-admin"]) {
    await pg.goto("file:///" + SRC + "/diag/" + f + ".svg"); const s = await pg.$("svg"); await s.screenshot({ path: `${OUT}/${f}.png` });
  }
  await b.close();
  // Arch-masked crops: [name, source, left, top, width, height]
  const crops = [["arch-door", "intro", 520, 30, 400, 600], ["arch-home", "home", 900, 90, 470, 660], ["arch-recap", "recap", 270, 60, 900, 760]];
  for (const [n, src, l, t, w, h] of crops) {
    const mask = Buffer.from(`<svg width="${w}" height="${h}"><path d="M0 ${h} V${w / 2} A${w / 2} ${w / 2} 0 0 1 ${w} ${w / 2} V${h} Z" fill="#fff"/></svg>`);
    await sharp(`${SRC}/img/${src}.png`).extract({ left: l, top: t, width: w, height: h }).composite([{ input: mask, blend: "dest-in" }]).png().toFile(`${OUT}/${n}.png`);
  }
  // Plain crops for screenshots.
  await sharp(`${SRC}/img/admin.png`).extract({ left: 0, top: 0, width: 1440, height: 760 }).toFile(`${OUT}/admin.png`);
  await sharp(`${SRC}/img/home.png`).toFile(`${OUT}/home.png`);
  await sharp(`${SRC}/img/detail2.png`).extract({ left: 0, top: 0, width: 1440, height: 820 }).toFile(`${OUT}/detail.png`);
  // Tile band.
  const tile = require("fs").readFileSync(SRC + "/tile.svg");
  const t = await sharp(tile, { density: 300 }).resize(80, 80).png().toBuffer();
  await sharp({ create: { width: 2400, height: 80, channels: 4, background: "#ffffff" } }).composite(Array.from({ length: 30 }, (_, i) => ({ input: t, left: i * 80, top: 0 }))).png().toFile(`${OUT}/tiles.png`);
  await sharp(SRC + "/img/flower.svg", { density: 600 }).resize(400, 400).png().toFile(`${OUT}/flower.png`);
  // Icons (lucide), white and blue.
  const icons = { lang: "LuLanguages", guide: "LuMic", pay: "LuWallet", yuan: "LuBadgeJapaneseYen", search: "LuSearch", shapes: "LuShapes", code: "LuCode", check: "LuCircleCheck", shield: "LuShieldCheck", key: "LuKeyRound", db: "LuDatabase", gauge: "LuGauge", cart: "LuShoppingCart", chart: "LuChartColumn", globe: "LuGlobe", rocket: "LuRocket", wechat: "LuMessageCircle", server: "LuServer", lock: "LuLock", users: "LuUsers" };
  for (const [k, name] of Object.entries(icons)) {
    const C = lu[name] || lu.LuCircle; if (!lu[name]) console.log("missing", name);
    for (const [suffix, color] of [["w", "#FFFFFF"], ["b", "#0F5BA7"]]) {
      const svg = renderToStaticMarkup(React.createElement(C, { size: 256, color, strokeWidth: 1.6 }));
      await sharp(Buffer.from(svg)).resize(256, 256).png().toFile(`${OUT}/i-${k}-${suffix}.png`);
    }
  }
  console.log("assets ok");
})().catch((e) => { console.error(e); process.exit(1); });
