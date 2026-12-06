// Captures du SITE EN LIGNE pour le rapport (pages publiques seulement). Usage, depuis la racine du dépôt :
//   node docs/rapport/latex/scripts/shots-live.mjs <dossier-de-sortie>
// Aucun formulaire n'est envoyé ; le composeur reçoit une phrase sans donnée personnelle.
import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";

const BASE = process.env.LIVE_URL ?? "https://agence-de-voyage-tunisie-chine.vercel.app";
const OUT = path.resolve(process.argv[2] ?? "shots-live");
fs.mkdirSync(OUT, { recursive: true });
const SLUG = "kairouan-mahdia-el-jem";

const b = await chromium.launch({ channel: process.env.PW_CHANNEL ?? "msedge" });
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5, locale: "fr-FR", reducedMotion: "reduce" });
const p = await ctx.newPage();
const step = async (name, fn) => { try { await fn(); console.log("ok", name); } catch (e) { console.log("ECHEC", name, String(e).slice(0, 200)); } };
const shot = async (name, opts = {}) => { await p.waitForTimeout(opts.wait ?? 900); await p.screenshot({ path: path.join(OUT, name + ".png") }); };
const go = async (url, wait = 1500) => { await p.goto(BASE + url, { waitUntil: "load", timeout: 60000 }); await p.waitForTimeout(wait); };
const toHeading = async (re, offset = -90) => {
  const h = p.locator("h1,h2,h3").filter({ hasText: re }).first();
  await h.evaluate((e) => e.scrollIntoView({ block: "start" })); await p.evaluate((o) => window.scrollBy(0, o), offset); await p.waitForTimeout(900);
};

await step("home-fr", async () => { await go("/fr"); await shot("home-fr"); });
await step("home-zh", async () => { await go("/"); await shot("home-zh"); });
await step("trois-tunisie", async () => { await go("/fr"); await p.setViewportSize({ width: 1440, height: 1180 }); await toHeading(/trois paysages/i, -90); await shot("trois-tunisie", { wait: 1800 }); await p.setViewportSize({ width: 1440, height: 900 }); });
await step("catalogue", async () => { await go("/fr/circuits"); await p.locator("#filter-region").selectOption("SUD"); await p.locator("#filter-season").selectOption("desert"); await p.waitForTimeout(800); await p.evaluate(() => window.scrollTo(0, 330)); await shot("catalogue"); });
await step("catalogue-neige", async () => { await go("/fr/circuits"); await p.locator("#filter-season").selectOption("snow"); await p.waitForTimeout(800); await p.evaluate(() => window.scrollTo(0, 330)); await shot("catalogue-neige"); });
await step("fiche", async () => { await go(`/fr/circuits/${SLUG}`); await shot("fiche"); });
await step("fiche-programme", async () => { await toHeading(/Jour 1/i, -140); await shot("fiche-programme"); });
await step("fiche-dormir", async () => { await toHeading(/Où dormir/i, -110); await shot("fiche-dormir"); });
await step("fiche-carte", async () => { await go(`/fr/circuits/${SLUG}`); await p.locator(".leaflet-container").first().scrollIntoViewIfNeeded(); await p.waitForTimeout(2500); await shot("fiche-carte"); });
await step("fiche-devis", async () => { await go(`/fr/circuits/${SLUG}`); await p.locator("#reserver").scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, 160)); await shot("fiche-devis"); });
await step("sur-mesure", async () => { await go(`/fr/sur-mesure?tour=${SLUG}&date=2027-04-12&travelers=3&guide=1`, 2500); await shot("sur-mesure"); });
await step("composeur", async () => {
  await go("/fr/composer", 2000);
  await p.getByLabel("Décrivez le voyage dont vous rêvez").fill("8 jours calmes entre désert et oasis, en octobre, avec de la photo");
  await p.getByRole("button", { name: /Composer mon voyage/ }).click();
  await p.locator('ol[aria-label="Votre itinéraire"] > li').first().waitFor({ timeout: 45000 });
  await p.evaluate(() => document.querySelector('ol[aria-label="Votre itinéraire"]')?.scrollIntoView({ block: "start" })); await p.evaluate(() => window.scrollBy(0, -560));
  await shot("composeur", { wait: 1800 });
});
await step("recherche-photo", async () => { await go("/fr/recherche-photo"); await shot("recherche-photo"); });
await step("experiences", async () => { await go("/fr/experiences"); await shot("experiences"); });
await step("journal", async () => { await go("/fr/journal"); await shot("journal"); });
await step("contact", async () => { await go("/fr/contact", 2500); await shot("contact"); });
await step("connexion", async () => { await go("/fr/connexion", 2000); await shot("connexion"); });
await step("a-propos", async () => { await go("/fr/a-propos"); await shot("a-propos"); });
await step("porte", async () => {
  const c2 = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5, locale: "fr-FR", reducedMotion: "no-preference" });
  const q = await c2.newPage(); await q.goto(BASE + "/fr", { waitUntil: "domcontentloaded" }); await q.waitForTimeout(1500);
  await q.screenshot({ path: path.join(OUT, "porte.png") }); await c2.close();
});
await step("mobile", async () => {
  const m = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: "fr-FR", reducedMotion: "reduce", isMobile: true, hasTouch: true });
  const q = await m.newPage();
  for (const [name, url] of [["mobile-home", "/fr"], ["mobile-catalogue", "/fr/circuits"], ["mobile-fiche", `/fr/circuits/${SLUG}`], ["mobile-composeur", "/fr/composer"]]) {
    await q.goto(BASE + url, { waitUntil: "load" }); await q.waitForTimeout(1800); await q.screenshot({ path: path.join(OUT, name + ".png") });
  }
  await m.close();
});
await b.close();
