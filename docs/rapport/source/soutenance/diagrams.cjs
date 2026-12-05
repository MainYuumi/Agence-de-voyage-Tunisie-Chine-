// UML and architecture diagrams for the defence deck, redrawn for projection.
// Canvas ~1200 x 640 units, placed about 6 in high on the slide: 30 units = 20 pt.
// Rendered to transparent PNG (x2.5) with the site's fonts.
const { chromium } = require("C:/Users/USER/Desktop/projet exigence/node_modules/playwright-core");
const fs = require("fs");
const path = require("path");

const DIR = __dirname;
const OUT = path.join(DIR, "diagrams");
fs.mkdirSync(OUT, { recursive: true });

const DEEP = "#0B3D6E";
const BLUE = "#0F5BA7";
const SURFACE = "#FFFBF5";
const SOFT = "#F4E6D4";
const MUTED = "#4A5B70";
const SANS = "Manrope";
const SERIF = "Instrument Serif";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const T = (x, y, s, { size = 30, anchor = "middle", font = SANS, fill = DEEP, weight = 400, italic = false } = {}) =>
  `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" ${italic ? 'font-style="italic"' : ""} text-anchor="${anchor}" fill="${fill}"${fill === "#FFFFFF" ? "" : ' stroke="#FBF1E6" stroke-width="7" stroke-linejoin="round" paint-order="stroke"'}>${esc(s)}</text>`;
const L = (x1, y1, x2, y2, { dash = false, w = 2.2, head = "", color = DEEP } = {}) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${w}" ${dash ? 'stroke-dasharray="10 8"' : ""} ${head ? `marker-end="url(#${head})"` : ""}/>`;
const DEFS = `<defs>
  <marker id="arr" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="12" markerHeight="12" orient="auto-start-reverse"><path d="M1 1 L11 6 L1 11" fill="none" stroke="${DEEP}" stroke-width="1.8"/></marker>
  <marker id="solid" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="11" markerHeight="11" orient="auto-start-reverse"><path d="M0 0 L12 6 L0 12 Z" fill="${DEEP}"/></marker>
  <marker id="tri" viewBox="0 0 16 16" refX="15" refY="8" markerWidth="16" markerHeight="16" orient="auto-start-reverse"><path d="M1 1 L15 8 L1 15 Z" fill="${SURFACE}" stroke="${DEEP}" stroke-width="1.6"/></marker>
  <marker id="diamond" viewBox="0 0 20 12" refX="19" refY="6" markerWidth="20" markerHeight="12" orient="auto"><path d="M1 6 L10 1 L19 6 L10 11 Z" fill="${DEEP}"/></marker>
</defs>`;
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${DEFS}${body}</svg>`;

/* ---------------------------------------------------------------- use cases */
function actor(x, y, label) {
  return `<g stroke="${DEEP}" stroke-width="2.6" fill="none">
    <circle cx="${x}" cy="${y}" r="17"/>
    <line x1="${x}" y1="${y + 17}" x2="${x}" y2="${y + 66}"/>
    <line x1="${x - 30}" y1="${y + 36}" x2="${x + 30}" y2="${y + 36}"/>
    <line x1="${x}" y1="${y + 66}" x2="${x - 24}" y2="${y + 104}"/>
    <line x1="${x}" y1="${y + 66}" x2="${x + 24}" y2="${y + 104}"/>
  </g>${T(x, y + 146, label, { size: 32, weight: 700 })}`;
}
function useCases() {
  const cx = 600, rx = 272, ry = 33;
  const ucs = ["Parcourir les circuits", "Demander un sur-mesure", "Réserver un circuit", "Payer (WeChat, Alipay, carte)", "Annuler une réservation", "Gérer circuits et contenus", "Suivre les réservations"];
  const ys = ucs.map((_, i) => 104 + i * 76);
  let b = `<rect x="292" y="14" width="616" height="610" rx="6" fill="${SURFACE}" stroke="${DEEP}" stroke-width="2"/>`;
  b += T(312, 52, "Jasmin Secret", { size: 30, anchor: "start", font: SERIF, fill: BLUE });
  ucs.forEach((u, i) => {
    b += `<ellipse cx="${cx}" cy="${ys[i]}" rx="${rx}" ry="${ry}" fill="${i < 2 ? "#FFFFFF" : i < 5 ? SOFT : "#E6EEF6"}" stroke="${DEEP}" stroke-width="2"/>`;
    b += T(cx, ys[i] + 10, u, { size: 30 });
  });
  const vis = [100, 96], cli = [100, 368], adm = [1100, 474];
  b += actor(...vis, "Visiteur") + actor(...cli, "Client") + actor(...adm, "Admin");
  // Client is a Visiteur (generalisation).
  b += L(100, 368 - 22, 100, 96 + 172, { head: "tri" });
  const link = (ax, ay, i, right = false) => L(right ? ax - 40 : ax + 40, ay + 40, right ? cx + rx : cx - rx, ys[i], { w: 2 });
  b += link(...vis, 0) + link(...vis, 1) + link(...cli, 2) + link(...cli, 3) + link(...cli, 4) + link(...adm, 5, true) + link(...adm, 6, true);
  return svg(1200, 640, b);
}

/* ---------------------------------------------------------------- classes */
function klass(x, y, w, name, attrs) {
  const h = 62 + attrs.length * 42 + 14;
  let b = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${SURFACE}" stroke="${DEEP}" stroke-width="2.2"/>`;
  b += `<rect x="${x}" y="${y}" width="${w}" height="58" fill="${DEEP}"/>`;
  b += T(x + w / 2, y + 42, name, { size: 36, font: SERIF, fill: "#FFFFFF" });
  attrs.forEach((a, i) => (b += T(x + 22, y + 58 + 40 + i * 42, a, { size: 30, anchor: "start" })));
  return { svg: b, h };
}
function classes() {
  const W = 320;
  const X = [0, 440, 880];
  const R1 = 10, R2 = 372;
  const user = klass(X[0], R1, W, "User", ["email", "role", "preferredLocale"]);
  const booking = klass(X[1], R1, W, "Booking", ["reference", "status", "startDate", "totalEur"]);
  const tour = klass(X[2], R1, W, "Tour", ["slug", "region", "priceEur"]);
  const option = klass(X[0], R2, W, "BookingOption", ["code", "quantity"]);
  const payment = klass(X[1], R2, W, "Payment", ["method", "status", "amountEur"]);
  const day = klass(X[2], R2, W, "TourDay", ["dayNumber", "place"]);
  let b = [user, booking, tour, option, payment, day].map((k) => k.svg).join("");
  const m = (x, y, s, anchor = "middle") => T(x, y, s, { size: 30, anchor, fill: BLUE, weight: 700 });
  // User 1 — 0..* Booking
  b += L(X[0] + W, 100, X[1], 100, { w: 2.2 }) + m(X[0] + W + 10, 88, "1", "start") + m(X[1] - 8, 88, "*", "end");
  // Booking * — 1 Tour
  b += L(X[1] + W, 100, X[2], 100, { w: 2.2 }) + m(X[1] + W + 10, 88, "*", "start") + m(X[2] - 8, 88, "1", "end");
  // Booking 1 ◆— * BookingOption (composition)
  b += `<line x1="${X[0] + W / 2}" y1="${R2}" x2="${X[1] + 60}" y2="${R1 + booking.h}" stroke="${DEEP}" stroke-width="2.2" marker-end="url(#diamond)"/>`;
  b += m(X[0] + W / 2 + 26, R2 - 14, "*", "start");
  // Booking 1 — 0..1 Payment
  b += L(X[1] + W / 2, R1 + booking.h, X[1] + W / 2, R2, { w: 2.2 }) + m(X[1] + W / 2 + 14, R2 - 14, "0..1", "start");
  // Tour 1 ◆— 1..* TourDay
  b += `<line x1="${X[2] + W / 2}" y1="${R2}" x2="${X[2] + W / 2}" y2="${R1 + tour.h}" stroke="${DEEP}" stroke-width="2.2" marker-end="url(#diamond)"/>`;
  b += m(X[2] + W / 2 + 14, R2 - 14, "1..*", "start");
  return svg(1200, 600, b);
}

/* ---------------------------------------------------------------- sequence */
function sequence() {
  const lanes = [
    ["Client", 150],
    ["Server Actions", 570],
    ["Base SQLite", 920],
    ["Email", 1170],
  ];
  const X = Object.fromEntries(lanes.map(([n, x]) => [n, x]));
  const top = 16, headH = 60, bottom = 700;
  let b = "";
  for (const [n, x] of lanes) {
    const w = n === "Email" ? 140 : n === "Client" ? 200 : n === "Base SQLite" ? 240 : 270;
    b += `<rect x="${x - w / 2}" y="${top}" width="${w}" height="${headH}" fill="${n === "Client" ? SOFT : SURFACE}" stroke="${DEEP}" stroke-width="2.2"/>`;
    b += T(x, top + 42, n, { size: 33, weight: 700 });
    b += L(x, top + headH, x, bottom, { dash: true, w: 1.8, color: MUTED });
  }
  // Activation bar on the server side.
  b += `<rect x="${X["Server Actions"] - 9}" y="126" width="18" height="536" fill="${SOFT}" stroke="${DEEP}" stroke-width="1.8"/>`;
  let y = 120;
  const msg = (from, to, label, { ret = false } = {}) => {
    y += 58;
    const a = X[from], c = X[to];
    const dir = c > a ? 1 : -1;
    const x1 = a + dir * (from === "Server Actions" ? 9 : 0), x2 = c - dir * (to === "Server Actions" ? 9 : 2);
    b += L(x1, y, x2, y, { dash: ret, w: 2.2, head: ret ? "arr" : "solid" });
    b += T((a + c) / 2, y - 13, label, { size: 34 });
  };
  const self = (on, label) => {
    y += 58;
    const x = X[on] + 9;
    b += `<path d="M${x} ${y - 14} H${x + 46} V${y + 14} H${x + 4}" fill="none" stroke="${DEEP}" stroke-width="2.2" marker-end="url(#solid)"/>`;
    b += T(x + 58, y + 11, label, { size: 34, anchor: "start" });
    y += 14;
  };
  y = 70;
  msg("Client", "Server Actions", "createBooking()");
  self("Server Actions", "zod, session, prix");
  msg("Server Actions", "Base SQLite", "Booking PENDING");
  msg("Server Actions", "Client", "page de paiement", { ret: true });
  msg("Client", "Server Actions", "confirmPayment()");
  self("Server Actions", "propriétaire et montant");
  msg("Server Actions", "Base SQLite", "CONFIRMED");
  msg("Server Actions", "Email", "confirmation");
  msg("Server Actions", "Client", "page de confirmation", { ret: true });
  return svg(1250, 720, b);
}

/* ---------------------------------------------------------------- architecture */
function box(x, y, w, h, title, sub, { fill = SURFACE, titleFont = SANS, titleSize = 30 } = {}) {
  let b = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${DEEP}" stroke-width="2.2"/>`;
  b += T(x + w / 2, y + (sub ? h / 2 - 4 : h / 2 + 11), title, { size: titleSize, weight: 700, font: titleFont });
  if (sub) b += T(x + w / 2, y + h / 2 + 34, sub, { size: 30, fill: MUTED });
  return b;
}
function architecture() {
  let b = "";
  b += box(0, 220, 230, 170, "Navigateur", "zh · fr · en", { fill: SOFT });
  // Next.js block
  b += `<rect x="310" y="20" width="520" height="580" fill="#FFFFFF" stroke="${DEEP}" stroke-width="2.6"/>`;
  b += T(570, 70, "Next.js 15 · App Router", { size: 34, font: SERIF, fill: BLUE });
  b += box(350, 100, 440, 140, "Pages serveur", "next-intl, 3 langues");
  b += box(350, 270, 440, 140, "Server Actions", "zod, prix, rôles");
  b += box(350, 440, 440, 130, "Middleware", "Auth.js, session JWT");
  b += box(920, 40, 280, 130, "Prisma", "ORM typé");
  b += box(920, 250, 280, 130, "SQLite", "13 modèles", { fill: SOFT });
  b += box(920, 460, 280, 130, "Nodemailer", "emails");
  b += L(230, 305, 306, 305, { head: "solid", w: 2.6 });
  b += L(790, 340, 916, 105, { head: "solid", w: 2.4 });
  b += L(1060, 170, 1060, 246, { head: "solid", w: 2.4 });
  b += L(790, 360, 916, 525, { head: "solid", w: 2.4 });
  return svg(1200, 620, b);
}

(async () => {
  const font = (f) => "file:///" + path.join(DIR, "fonts", f).replace(/\\/g, "/");
  const css = `
    @font-face { font-family: "Manrope"; src: url("${font("Manrope-Regular.ttf")}"); font-weight: 400; }
    @font-face { font-family: "Manrope"; src: url("${font("Manrope-Bold.ttf")}"); font-weight: 700; }
    @font-face { font-family: "Instrument Serif"; src: url("${font("InstrumentSerif-Regular.ttf")}"); }
    html, body { margin: 0; background: transparent; }`;
  const items = { "uml-cas-utilisation": useCases(), "uml-classes": classes(), "uml-sequence": sequence(), architecture: architecture() };
  const b = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
  const p = await b.newPage({ deviceScaleFactor: 2.5 });
  for (const [name, s] of Object.entries(items)) {
    fs.writeFileSync(path.join(OUT, name + ".svg"), s);
    await p.setContent(`<!doctype html><html><head><style>${css}</style></head><body>${s}</body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(300);
    const el = await p.$("svg");
    await el.screenshot({ path: path.join(OUT, name + ".png"), omitBackground: true });
    console.log(name);
  }
  await b.close();
})();
