import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { LODGINGS } from "../../prisma/seed-data/lodgings";
import { TOURS as TOURS_SUD } from "../../prisma/seed-data/tours";
import { TOURS_NORD_OUEST } from "../../prisma/seed-data/tours-nord-ouest";
import { TOURS_NORD_SAHEL } from "../../prisma/seed-data/tours-nord-sahel";
import { TOURS_SAHEL_SUD } from "../../prisma/seed-data/tours-sahel-sud";
import { SEASONS, TOUR_REGIONS } from "../../lib/constants";
import { PHOTOS } from "../../lib/images";

const ALL = [...TOURS_NORD_SAHEL, ...TOURS_SUD, ...TOURS_NORD_OUEST, ...TOURS_SAHEL_SUD];
const ON_SALE = ALL.filter((t) => !t.retired);
const CJK = /[\u4e00-\u9fff]/;

describe("circuits du catalogue", () => {
  it("chaque circuit a trois langues, des jours cohérents et un programme complet", () => {
    for (const t of ALL) {
      expect(t.days.length, t.slug).toBe(t.durationDays);
      for (const f of ["title", "subtitle", "description", "accommodations", "whyLove"] as const) {
        expect(CJK.test(t[f].zh), `${t.slug}.${f}.zh`).toBe(true);
        expect(t[f].fr.length, `${t.slug}.${f}.fr`).toBeGreaterThan(5);
        expect(t[f].en.length, `${t.slug}.${f}.en`).toBeGreaterThan(5);
      }
      for (const d of t.days) {
        for (const f of ["title", "text"] as const) {
          expect(CJK.test(d[f].zh) && d[f].fr && d[f].en, `${t.slug} ${d.place} ${f}`).toBeTruthy();
        }
        // Tunisia's bounding box: a wrong sign or a swapped latitude/longitude is caught here.
        expect(d.lat, `${t.slug} ${d.place}`).toBeGreaterThan(30);
        expect(d.lat).toBeLessThan(37.6);
        expect(d.lng).toBeGreaterThan(7.4);
        expect(d.lng).toBeLessThan(11.7);
      }
    }
  });

  it("les prix évitent le chiffre 4 et les suppléments aussi", () => {
    for (const t of ALL) {
      expect(String(t.priceEur), t.slug).not.toContain("4");
      expect(String(t.singleSupplementEur), t.slug).not.toContain("4");
    }
  });

  it("régions et saisons connues ; chaque région a au moins deux circuits en vente", () => {
    for (const t of ALL) {
      expect(TOUR_REGIONS as readonly string[], t.slug).toContain(t.region);
      const seasons = t.seasons.split(",");
      expect(seasons.length, t.slug).toBeGreaterThan(0);
      for (const s of seasons) expect(SEASONS as readonly string[], `${t.slug} ${s}`).toContain(s);
    }
    for (const region of ["NORD", "SAHEL", "SUD"]) expect(ON_SALE.filter((t) => t.region === region).length, region).toBeGreaterThanOrEqual(2);
  });

  it("au moins trois circuits neige, qui disent que la neige n'est pas garantie", () => {
    const snow = ON_SALE.filter((t) => t.seasons.split(",").includes("snow"));
    expect(snow.length).toBeGreaterThanOrEqual(3);
    for (const t of snow) {
      expect(t.description.fr, t.slug).toMatch(/certains hivers/);
      expect(t.description.fr, t.slug).toMatch(/jamais garantie|non garantie/);
      expect(t.description.zh, t.slug).toContain("不保证");
      expect(t.description.en, t.slug).toMatch(/some winters/);
    }
  });

  it("« Tunisie romaine et Kairouan » est retirée de la vente ; le grand tour dure 14 jours", () => {
    expect(ALL.find((t) => t.slug === "tunisie-romaine-et-kairouan")?.retired).toBe(true);
    expect(ON_SALE.find((t) => t.slug === "grand-tour-nord-sud-14-jours")?.durationDays).toBe(14);
    expect(ON_SALE.length).toBeGreaterThanOrEqual(19);
  });

  it("les slugs sont uniques", () => {
    expect(new Set(ALL.map((t) => t.slug)).size).toBe(ALL.length);
  });
});

describe("photos des circuits", () => {
  it("existent, en trois largeurs, et n'appartiennent qu'à un seul circuit en vente", () => {
    const owner = new Map<string, string>();
    for (const t of ON_SALE) {
      for (const key of [t.hero, ...t.gallery]) {
        const p = PHOTOS[key];
        expect(p, `${t.slug}: ${key}`).toBeDefined();
        expect(owner.get(key) ?? t.slug, `la photo ${key} sert deux circuits`).toBe(t.slug);
        owner.set(key, t.slug);
        if (p.src.startsWith("/photos/")) {
          const name = p.src.replace("/photos/", "").replace(".webp", "");
          for (const w of [640, 1080, 1800]) expect(existsSync(join(process.cwd(), "public", "photos", `${name}-w${w}.webp`)), `${name}-w${w}`).toBe(true);
        }
      }
    }
  });

  it("les photos Commons portent un crédit avec licence", () => {
    for (const [key, p] of Object.entries(PHOTOS)) {
      if (p.src.startsWith("/photos/")) expect(p.credit, key).toMatch(/Wikimedia Commons/);
    }
  });
});

describe("adresses recommandées", () => {
  it("chaque adresse a une source https, des coordonnées en Tunisie, trois langues, ni prix ni avis", () => {
    for (const l of LODGINGS) {
      expect(l.sourceUrl, l.slug).toMatch(/^https:\/\//);
      if (l.website) expect(l.website, l.slug).toMatch(/^https:\/\//);
      expect(l.lat).toBeGreaterThan(30);
      expect(l.lat).toBeLessThan(37.6);
      expect(l.lng).toBeGreaterThan(7.4);
      expect(l.lng).toBeLessThan(11.7);
      expect(CJK.test(l.description.zh), l.slug).toBe(true);
      for (const text of [l.description.fr, l.description.en, l.description.zh]) expect(text, l.slug).not.toMatch(/€|\$|TND|dinars?|euros?|prix|price|reviews?|avis|评分|评价/i);
    }
    expect(new Set(LODGINGS.map((l) => l.slug)).size).toBe(LODGINGS.length);
  });

  it("les circuits ne citent que des adresses connues", () => {
    const known = new Set(LODGINGS.map((l) => l.slug));
    for (const t of ALL) for (const d of t.days) if (d.lodging) expect(known.has(d.lodging), `${t.slug}: ${d.lodging}`).toBe(true);
  });

  it("jamais le mot « partenaire » dans les textes d'adresses", () => {
    for (const l of LODGINGS) for (const text of Object.values(l.description)) expect(text).not.toMatch(/partenaire|partner|合作/i);
  });
});
