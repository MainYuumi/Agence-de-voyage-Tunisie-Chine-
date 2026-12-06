import path from "node:path";
import { test, type Page } from "@playwright/test";
import { DEMO_ADMIN, DEMO_CLIENT, adminEmailLogin, dateIn, db, humanCheckDone, mails, resetLimits, signIn } from "../../../tests/support/e2e";

const OUT = path.resolve(__dirname, "shots");
const KONNECT = "http://localhost:3101";
const shot = async (page: Page, name: string, opts: { full?: boolean } = {}) => {
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: opts.full ?? false });
  console.log("shot", name);
};

/** Captures only: the Turnstile script is replaced by a stub that hands out Cloudflare's documented dummy token (the test secret key accepts it). */
const STUB = `window.turnstile = { render(el, o) { const i = document.createElement("input"); i.type = "hidden"; i.name = "cf-turnstile-response"; i.value = "XXXX.DUMMY.TOKEN.XXXX"; el.appendChild(i); setTimeout(() => o.callback("XXXX.DUMMY.TOKEN.XXXX"), 50); return "w1"; }, reset() {}, remove() {} };`;
const stubTurnstile = (ctx: { route: Page["route"] }) => ctx.route(/challenges\.cloudflare\.com\/turnstile\/v0\/api\.js/, (r) => r.fulfill({ status: 200, contentType: "application/javascript", body: STUB }));
const step = async (name: string, fn: () => Promise<void>) => {
  try { await fn(); } catch (e) { console.log("FAILED", name, String(e).slice(0, 300)); }
};

test("captures du rapport", async ({ page, browser }) => {
  await resetLimits();
  await stubTurnstile(page.context());
  const slug = "sahara-prive-douz";

  // Public pages
  await step("home", async () => { await page.goto("/fr", { waitUntil: "load" }); await shot(page, "home-fr"); });
  await step("home-zh", async () => { await page.goto("/", { waitUntil: "load" }); await shot(page, "home-zh"); });
  await step("trois", async () => {
    await page.goto("/fr", { waitUntil: "load" });
    const h = page.locator("h2").filter({ hasText: /trois/i }).first();
    await h.scrollIntoViewIfNeeded(); await page.evaluate(() => window.scrollBy(0, -120)); await shot(page, "trois-tunisie");
  });
  await step("porte", async () => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5, locale: "fr-FR", reducedMotion: "no-preference" });
    const p = await ctx.newPage();
    await p.goto("http://localhost:3100/fr", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(1300);
    await p.screenshot({ path: path.join(OUT, "porte-intro.png") }); console.log("shot porte-intro"); await ctx.close();
  });
  await step("catalogue", async () => { await page.goto("/fr/circuits", { waitUntil: "load" }); await page.waitForSelector('a[href*="/circuits/"]'); await page.evaluate(() => window.scrollTo(0, 560)); await shot(page, "catalogue"); });
  await step("fiche", async () => { await page.goto(`/fr/circuits/${slug}`, { waitUntil: "load" }); await shot(page, "fiche-circuit"); });
  await step("fiche-bas", async () => {
    await page.locator("#reserver").scrollIntoViewIfNeeded(); await page.evaluate(() => window.scrollBy(0, 200)); await shot(page, "module-reservation");
  });
  await step("carte", async () => {
    await page.goto(`/fr/circuits/${slug}`, { waitUntil: "load" });
    await page.locator(".leaflet-container").first().scrollIntoViewIfNeeded(); await page.waitForTimeout(2500); await shot(page, "fiche-carte");
  });
  await step("experiences", async () => { await page.goto("/fr/experiences", { waitUntil: "load" }); await shot(page, "experiences"); });
  await step("journal", async () => { await page.goto("/fr/journal", { waitUntil: "load" }); await shot(page, "journal"); });
  await step("sur-mesure", async () => { await page.goto(`/fr/sur-mesure?tour=${slug}&date=${dateIn(60)}&travelers=3&guide=1`, { waitUntil: "load" }); await page.waitForTimeout(1500); await shot(page, "devis-prerempli"); });
  await step("connexion", async () => { await page.goto("/fr/connexion", { waitUntil: "load" }); await shot(page, "connexion"); });
  await step("mobile", async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: "fr-FR", reducedMotion: "reduce" });
    const p = await ctx.newPage(); await p.goto("http://localhost:3100/fr", { waitUntil: "load" }); await p.waitForTimeout(1500);
    await p.screenshot({ path: path.join(OUT, "mobile-home.png") }); console.log("shot mobile-home");
    await p.goto(`http://localhost:3100/fr/circuits/${slug}`, { waitUntil: "load" }); await p.waitForTimeout(1500);
    await p.screenshot({ path: path.join(OUT, "mobile-fiche.png") }); console.log("shot mobile-fiche"); await ctx.close();
  });

  // AI pages (stand-in provider)
  await step("composeur", async () => {
    await page.goto("/fr/composer", { waitUntil: "load" });
    await page.getByLabel("Décrivez le voyage dont vous rêvez").fill("8 jours calmes dans le désert, en octobre");
    await page.getByRole("button", { name: "Composer mon voyage" }).click();
    await page.locator('ol[aria-label="Votre itinéraire"] > li').first().waitFor();
    await page.evaluate(() => document.querySelector('ol[aria-label="Votre itinéraire"]')?.scrollIntoView({ block: "start" })); await page.evaluate(() => window.scrollBy(0, -140)); await shot(page, "composeur");
  });
  await step("photo", async () => { await page.goto("/fr/recherche-photo", { waitUntil: "load" }); await shot(page, "recherche-photo"); });

  // Contact + emails
  await step("contact", async () => {
    await page.goto("/fr/contact", { waitUntil: "load" });
    await page.locator('input[name="name"]').fill("Chen Jie");
    await page.locator('input[name="email"]').fill("chen.jie@example.cn");
    await page.locator('input[name="subject"]').fill("Voyage de noces en avril");
    await page.locator('textarea[name="message"]').fill("Bonjour, nous aimerions un circuit calme dans le Sud, avec un guide mandarinophone.");
    await humanCheckDone(page);
    await page.locator('form button[type="submit"]').click();
    await page.getByText("Message envoyé").waitFor({ timeout: 20000 });
  });

  // Client journey
  await step("client", async () => {
    await signIn(page, DEMO_CLIENT.email, DEMO_CLIENT.password);
    await page.goto(`/fr/reservation?tour=${slug}&date=${dateIn(60)}&travelers=2&guide=1&singles=1`, { waitUntil: "load" });
    await shot(page, "recapitulatif");
    await page.locator('form input[type="checkbox"]').check();
    await page.locator('form button[type="submit"]').click();
    await page.waitForURL(/\/paiement/);
    await page.locator("label", { hasText: "Carte bancaire" }).click().catch(() => {});
    await shot(page, "paiement-simule");
    await page.getByRole("button", { name: /^Payer / }).click();
    await page.waitForURL(/\/confirmation/);
    await shot(page, "confirmation");
    await page.goto("/fr/compte", { waitUntil: "load" }); await shot(page, "compte");
  });

  // Konnect payment page (mock of the API)
  await step("konnect", async () => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5, locale: "fr-FR", reducedMotion: "reduce" });
    await stubTurnstile(ctx);
    const p = await ctx.newPage();
    await signIn(p, DEMO_CLIENT.email, DEMO_CLIENT.password, `${KONNECT}/fr/connexion`);
    await p.goto(`${KONNECT}/fr/reservation?tour=${slug}&date=${dateIn(70)}&travelers=2`, { waitUntil: "load" });
    await p.locator('form input[type="checkbox"]').check(); await p.locator('form button[type="submit"]').click(); await p.waitForURL(/\/paiement/);
    await p.screenshot({ path: path.join(OUT, "paiement-konnect.png") }); console.log("shot paiement-konnect"); await ctx.close();
  });

  // Back office
  await step("admin-2fa", async () => {
    await page.context().clearCookies();
    await db.adminLoginCode.deleteMany();
    await signIn(page, DEMO_ADMIN.email, DEMO_ADMIN.password, "/connexion?callbackUrl=/admin");
    await page.locator("#mfa-code").waitFor();
    await shot(page, "admin-2fa");
  });
  await step("admin", async () => {
    await page.context().clearCookies();
    await resetLimits();
    await adminEmailLogin(page);
    await shot(page, "admin-tableau");
    await page.goto("/admin/utilisateurs", { waitUntil: "load" }); await shot(page, "admin-clients");
    await page.goto("/admin/utilisateurs/equipe", { waitUntil: "load" }); await shot(page, "admin-equipe");
    await page.goto("/admin/reservations", { waitUntil: "load" }); await shot(page, "admin-reservations");
    const tour = await db.tour.findFirstOrThrow({ where: { slug }, select: { id: true } });
    await page.goto(`/admin/circuits/${tour.id}`, { waitUntil: "load" }); await shot(page, "admin-editeur");
    const b = await db.booking.findFirst({ select: { id: true }, orderBy: { createdAt: "desc" } });
    if (b) { await page.goto(`/admin/reservations/${b.id}/carnet`, { waitUntil: "load" }); await shot(page, "admin-carnet"); }
    await page.goto("/admin/demandes", { waitUntil: "load" }); await shot(page, "admin-demandes");
    await page.goto("/admin/audit", { waitUntil: "load" }); await shot(page, "admin-audit");
  });

  // Emails (rendered from the outbox)
  await step("emails", async () => {
    const all = await mails(() => true, 1);
    const pick = (re: RegExp) => all.find((m) => re.test(m.subject));
    const targets: [string, RegExp][] = [["email-confirmation-client", /Votre réservation|Confirmation/i], ["email-agence-contact", /Nouveau message/i], ["email-code-admin", /code/i]];
    for (const [name, re] of targets) {
      const m = pick(re); if (!m) { console.log("no mail", name); continue; }
      const p = await page.context().newPage(); await p.setViewportSize({ width: 760, height: 900 });
      await p.setContent(m.html); await p.waitForTimeout(400); await p.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: true }); console.log("shot", name, "|", m.subject); await p.close();
    }
    console.log("subjects:", all.map((m) => m.subject).join(" || "));
  });
});
