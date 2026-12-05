// Screenshots for the defence deck, 1920 x 1080. Run with the dev server on :3000.
const { chromium } = require("C:/Users/USER/Desktop/projet exigence/node_modules/playwright-core");
const OUT = __dirname + "/shots";
const B = "http://localhost:3000";
require("fs").mkdirSync(OUT, { recursive: true });

const hideBadge = () => {
  const add = () => {
    const st = document.createElement("style");
    st.textContent = "nextjs-portal{display:none!important}";
    (document.head || document.documentElement).appendChild(st);
  };
  if (document.documentElement) add();
  else document.addEventListener("DOMContentLoaded", add);
};

async function settle(p) {
  await p.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 700) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 50));
    }
    scrollTo(0, 0);
    document.querySelectorAll(".reveal").forEach((e) => e.classList.add("is-visible"));
  });
  await p.waitForTimeout(1200);
}

async function context(b) {
  const c = await b.newContext({ viewport: { width: 1920, height: 1080 } });
  await c.addInitScript(() => sessionStorage.setItem("js-door-opened", "1"));
  await c.addInitScript(hideBadge);
  return c;
}

async function login(c, email, pw) {
  const p = await c.newPage();
  await p.goto(B + "/fr/connexion", { waitUntil: "networkidle", timeout: 180000 });
  await p.fill("input[type=email]", email);
  await p.fill("input[type=password]", pw);
  await Promise.all([p.waitForURL((u) => !u.pathname.includes("connexion"), { timeout: 60000 }), p.click("button[type=submit]")]);
  await p.close();
}

async function shot(c, url, name, { scrollTo: sel, offset = 0 } = {}) {
  const p = await c.newPage();
  await p.goto(B + url, { waitUntil: "networkidle", timeout: 180000 });
  await settle(p);
  if (sel) {
    await p.$eval(sel, (e, o) => window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - o), offset);
    await p.waitForTimeout(900);
  }
  await p.screenshot({ path: `${OUT}/${name}.png` });
  return p;
}

async function bookingFlow(c, locale, tour, prefix) {
  const pre = locale === "zh" ? "" : "/" + locale;
  const date = new Date(Date.now() + 70 * 864e5).toISOString().slice(0, 10);
  if (locale === "fr") (await shot(c, `${pre}/circuits/${tour}`, `${prefix}-1-circuit`)).close();
  const p = await shot(c, `${pre}/reservation?tour=${tour}&date=${date}&travelers=2&guide=1&cuisine=1`, `${prefix}-2-recap`);
  await p.check("input.check");
  await Promise.all([p.waitForURL(/paiement/, { timeout: 60000 }), p.click("form button[type=submit]")]);
  await p.waitForLoadState("networkidle");
  await p.check("input[name=method][value=WECHAT]", { force: true });
  await p.waitForTimeout(800);
  await p.screenshot({ path: `${OUT}/${prefix}-3-paiement.png` });
  if (locale === "fr") {
    await p.getByRole("button", { name: /payé|paid|已付款|已支付/i }).click();
    await p.waitForURL(/confirmation/, { timeout: 60000 });
    await p.waitForLoadState("networkidle");
    await p.waitForTimeout(800);
    await p.screenshot({ path: `${OUT}/${prefix}-4-confirmation.png` });
  }
  await p.close();
}

(async () => {
  const b = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });

  const pub = await context(b);
  (await shot(pub, "/fr", "home-fr")).close();
  (await shot(pub, "/", "home-zh")).close();
  (await shot(pub, "/fr", "three-fr", { scrollTo: "#three-title", offset: 140 })).close();
  (await shot(pub, "/fr/circuits", "circuits-fr")).close();

  const adm = await context(b);
  await login(adm, "admin@jasminsecret.tn", "Admin1234!");
  const a = await adm.newPage();
  await a.goto(B + "/admin", { waitUntil: "networkidle", timeout: 180000 });
  await a.waitForTimeout(2500);
  await a.screenshot({ path: `${OUT}/admin.png` });
  await a.close();

  const cli = await context(b);
  await login(cli, "client@demo.cn", "Client1234!");
  await bookingFlow(cli, "fr", "sahel-ribats-et-rivages", "flow");
  await bookingFlow(cli, "zh", "kroumirie-forets-et-neige", "zh");

  await b.close();
  console.log("done");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
