const { chromium } = require(process.argv[2] + "/node_modules/playwright-core");
const out = process.argv[3]; const B = "http://localhost:3000";
async function nobadge(p) { await p.addStyleTag({ content: "nextjs-portal{display:none!important}" }); }
async function settle(p) {
  await nobadge(p);
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 80)); } scrollTo(0, 0); document.querySelectorAll(".reveal").forEach(e => e.classList.add("is-visible")); });
  await p.waitForTimeout(1500);
}
async function login(ctx, email, pw) {
  const p = await ctx.newPage(); await p.goto(B + "/fr/connexion", { waitUntil: "networkidle", timeout: 120000 });
  await p.fill("input[type=email]", email); await p.fill("input[type=password]", pw);
  await Promise.all([p.waitForURL((u) => !u.pathname.includes("connexion"), { timeout: 60000 }), p.click("button[type=submit]")]); await p.close();
}
(async () => {
  const b = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
  const hide = () => { const st = document.createElement("style"); st.textContent = "nextjs-portal{display:none!important}"; (document.head || document.documentElement).appendChild(st); };
  const mk = async (w, h) => { const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }); await c.addInitScript(() => sessionStorage.setItem("js-door-opened", "1")); await c.addInitScript(hide); return c; };
  const pub = await mk(1440, 900);
  const pages = [["home", "/fr"], ["circuits", "/fr/circuits"], ["detail", "/fr/circuits/ksour-et-etoiles-du-sud"], ["surmesure", "/fr/sur-mesure"], ["home-zh", "/"]];
  for (const [n, u] of pages) { const p = await pub.newPage(); await p.goto(B + u, { waitUntil: "networkidle", timeout: 120000 }); await settle(p); await p.screenshot({ path: `${out}/${n}.png` }); await p.close(); }
  // detail page, booking area lower down
  { const p = await pub.newPage(); await p.goto(B + "/fr/circuits/ksour-et-etoiles-du-sud", { waitUntil: "networkidle" }); await settle(p); await p.evaluate(() => scrollTo(0, 900)); await p.waitForTimeout(800); await p.screenshot({ path: `${out}/detail2.png` }); await p.close(); }
  const mob = await mk(375, 812);
  { const p = await mob.newPage(); await p.goto(B + "/fr", { waitUntil: "networkidle" }); await settle(p); await p.screenshot({ path: `${out}/mobile.png` }); await p.close(); }
  // door intro (no session flag)
  { const c = await b.newContext({ viewport: { width: 1440, height: 900 } }); await c.addInitScript(hide); const p = await c.newPage(); await p.goto(B + "/fr", { waitUntil: "networkidle" }); await p.waitForTimeout(800); await nobadge(p); await p.screenshot({ path: `${out}/intro.png` }); await c.close(); }
  const cli = await mk(1440, 900); await login(cli, "client@demo.cn", "Client1234!");
  for (const [n, u] of [["compte", "/fr/compte"]]) { const p = await cli.newPage(); await p.goto(B + u, { waitUntil: "networkidle" }); await settle(p); await p.screenshot({ path: `${out}/${n}.png` }); await p.close(); }
  // booking flow: summary page
  { const p = await cli.newPage(); const d = new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10);
    await p.goto(`${B}/fr/reservation?tour=ksour-et-etoiles-du-sud&date=${d}&travelers=2&guide=1&cuisine=1`, { waitUntil: "networkidle" }); await settle(p); await p.screenshot({ path: `${out}/recap.png` }); await p.close(); }
  const adm = await mk(1440, 900); await login(adm, "admin@jasminsecret.tn", "Admin1234!");
  for (const [n, u] of [["admin", "/admin"], ["admin-resa", "/admin/reservations"]]) { const p = await adm.newPage(); await p.goto(B + u, { waitUntil: "networkidle" }); await p.waitForTimeout(2000); await nobadge(p); await p.screenshot({ path: `${out}/${n}.png` }); await p.close(); }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
