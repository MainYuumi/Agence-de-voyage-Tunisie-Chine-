import { describe, expect, it } from "vitest";
import { OPTION_PRICES, OPTION_PRICES_TND, TND_PER_EUR, computePrice, computePriceTnd, eurToMillimes } from "@/lib/pricing";

const choices = { durationDays: 8, travelers: 2, mandarinGuide: false, singleRooms: 0, airportTransfer: false, chineseCuisine: false };
const tour = { priceEur: 5880, singleSupplementEur: 880 };
const tourTnd = { priceTnd: eurToMillimes(5880), singleSupplementTnd: eurToMillimes(880) };

describe("prix en euros", () => {
  it("base = prix par personne × voyageurs, sans option", () => {
    expect(computePrice({ ...choices, ...tour })).toEqual({ baseEur: 11760, lines: [], optionsEur: 0, totalEur: 11760 });
  });

  it("options : guide par jour, single par chambre, transfert forfaitaire, cuisine par personne et par jour", () => {
    const p = computePrice({ ...choices, ...tour, mandarinGuide: true, singleRooms: 1, airportTransfer: true, chineseCuisine: true });
    expect(p.lines).toEqual([
      { code: "MANDARIN_GUIDE", quantity: 8, unitEur: 128, totalEur: 1024 },
      { code: "SINGLE_ROOM", quantity: 1, unitEur: 880, totalEur: 880 },
      { code: "AIRPORT_TRANSFER", quantity: 1, unitEur: 168, totalEur: 168 },
      { code: "CHINESE_CUISINE", quantity: 16, unitEur: 38, totalEur: 608 },
    ]);
    expect(p.optionsEur).toBe(1024 + 880 + 168 + 608);
    expect(p.totalEur).toBe(11760 + p.optionsEur);
  });

  it("chambres single plafonnées au nombre de voyageurs, voyageurs entiers et au moins 1", () => {
    expect(computePrice({ ...choices, ...tour, singleRooms: 5 }).lines[0]).toMatchObject({ code: "SINGLE_ROOM", quantity: 2 });
    expect(computePrice({ ...choices, ...tour, singleRooms: -3 }).lines).toEqual([]);
    expect(computePrice({ ...choices, ...tour, travelers: 0 }).baseEur).toBe(5880);
    expect(computePrice({ ...choices, ...tour, travelers: 2.7 }).baseEur).toBe(11760);
  });

  it("les prix des options évitent le chiffre 4", () => {
    for (const price of Object.values(OPTION_PRICES)) expect(String(price)).not.toContain("4");
  });
});

describe("prix en dinars (millimes)", () => {
  it("conversion au taux fixe, arrondie au dinar", () => {
    expect(TND_PER_EUR).toBe(3.4);
    expect(eurToMillimes(128)).toBe(435_000); // 435,2 TND
    expect(eurToMillimes(38)).toBe(129_000); // 129,2 TND
    expect(eurToMillimes(5880)).toBe(19_992_000);
    expect(eurToMillimes(0)).toBe(0);
    for (const eur of [1, 7, 99, 168, 3385, 12345]) expect(eurToMillimes(eur) % 1000).toBe(0);
  });

  it("mêmes lignes, dans le même ordre, qu'en euros", () => {
    const opts = { ...choices, mandarinGuide: true, singleRooms: 1, airportTransfer: true, chineseCuisine: true };
    const eur = computePrice({ ...opts, ...tour });
    const tnd = computePriceTnd({ ...opts, ...tourTnd });
    expect(tnd.lines.map((l) => [l.code, l.quantity])).toEqual(eur.lines.map((l) => [l.code, l.quantity]));
    expect(tnd.lines.map((l) => l.unitTnd)).toEqual([OPTION_PRICES_TND.MANDARIN_GUIDE, tourTnd.singleSupplementTnd, OPTION_PRICES_TND.AIRPORT_TRANSFER, OPTION_PRICES_TND.CHINESE_CUISINE]);
    expect(tnd.baseTnd).toBe(tourTnd.priceTnd * 2);
    expect(tnd.totalTnd).toBe(tnd.baseTnd + tnd.optionsTnd);
    expect(tnd.optionsTnd).toBe(tnd.lines.reduce((s, l) => s + l.totalTnd, 0));
  });

  it("le prix en dinars d'un circuit est celui de la base, pas une conversion", () => {
    const tnd = computePriceTnd({ ...choices, travelers: 1, priceTnd: 13_188_000, singleSupplementTnd: 0 });
    expect(tnd.totalTnd).toBe(13_188_000);
  });
});
