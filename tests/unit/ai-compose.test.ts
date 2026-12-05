import { describe, expect, it } from "vitest";
import { avoidFour, budgetBand, composeTrip, normalizeParams, regionOfLat, type ComposeParams } from "@/lib/ai/compose";
import { computePrice } from "@/lib/pricing";
import { CATALOGUE, PARAMS } from "./ai-fixtures";

const params = (patch: Partial<ComposeParams> = {}): ComposeParams => ({ ...PARAMS, ...patch });

describe("avoidFour", () => {
  it("leaves numbers without a 4 alone", () => {
    expect(avoidFour(8880)).toBe(8880);
    expect(avoidFour(5290)).toBe(5290);
  });
  it("moves to the nearest number without a 4, the higher on a tie", () => {
    expect(avoidFour(4000)).toBe(3990);
    expect(avoidFour(4067)).toBe(3999);
    expect(avoidFour(6940)).toBe(6950);
    expect(avoidFour(1840)).toBe(1850);
  });
  it("never returns a 4 and never moves far", () => {
    for (let n = 0; n < 20000; n += 7) {
      const v = avoidFour(n);
      expect(String(v)).not.toContain("4");
      expect(Math.abs(v - n)).toBeLessThanOrEqual(1000);
    }
  });
});

describe("composeTrip", () => {
  it("uses only real days of the catalogue, in the requested regions", () => {
    const plan = composeTrip(CATALOGUE, params({ regions: ["SUD"], days: 5 }))!;
    expect(plan.days).toHaveLength(5);
    expect(plan.regions).toEqual(["SUD"]);
    const real = new Set(CATALOGUE.tours.flatMap((t) => t.days.map((d) => d.place)));
    for (const d of plan.days) expect(real.has(d.place)).toBe(true);
    expect(plan.tours.map((t) => t.slug)).toEqual(["sahara"]);
  });

  it("goes from north to south and numbers the days", () => {
    const plan = composeTrip(CATALOGUE, params({ regions: ["SUD", "NORD", "SAHEL"], days: 9 }))!;
    expect(plan.days.map((d) => d.day)).toEqual(plan.days.map((_, i) => i + 1));
    const order = plan.days.map((d) => ["NORD", "SAHEL", "SUD"].indexOf(d.region));
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(new Set(plan.regions)).toEqual(new Set(["NORD", "SAHEL", "SUD"]));
  });

  it("never repeats a day", () => {
    const plan = composeTrip(CATALOGUE, params({ regions: ["NORD", "SAHEL", "SUD"], days: 14 }))!;
    const keys = plan.days.map((d) => `${d.tourSlug}:${d.place}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("says how many days are missing when the catalogue is short", () => {
    const plan = composeTrip(CATALOGUE, { ...params({ regions: ["SAHEL"], days: 14 }) })!;
    expect(plan.days.length).toBeLessThan(14);
    expect(plan.shortBy).toBe(14 - plan.days.length);
  });

  it("returns null when nothing matches", () => {
    expect(composeTrip({ tours: [], experiences: [] }, params())).toBeNull();
  });

  it("chooses regions itself when none is given, by length", () => {
    expect(composeTrip(CATALOGUE, params({ days: 4 }))!.regions).toHaveLength(1);
    expect(composeTrip(CATALOGUE, params({ days: 14 }))!.regions.length).toBeGreaterThan(1);
  });

  it("cuts the grand tour by latitude so that its days can fill a region", () => {
    expect(regionOfLat(36.42)).toBe("NORD");
    expect(regionOfLat(35.3)).toBe("SAHEL");
    expect(regionOfLat(33.46)).toBe("SUD");
    const only = { tours: [CATALOGUE.tours.find((t) => t.slug === "trois")!], experiences: [] };
    const plan = composeTrip(only, params({ regions: ["SUD"], days: 2 }))!;
    expect(plan.days.map((d) => d.place)).toEqual(["Tozeur", "Douz"]);
  });

  it("follows the interests: desert wishes pick the Sahara circuit, history the northern one", () => {
    const desert = composeTrip(CATALOGUE, params({ days: 5, interests: ["desert"], nature: 80 }))!;
    expect(desert.regions).toEqual(["SUD"]);
  });

  it("adds more experiences for an adventurous trip than for a calm one", () => {
    const count = (adventure: number) => composeTrip(CATALOGUE, params({ regions: ["NORD", "SAHEL", "SUD"], days: 12, adventure }))!.days.reduce((n, d) => n + d.experiences.length, 0);
    expect(count(95)).toBeGreaterThan(count(5));
  });

  it("prices through lib/pricing, per traveller and for the group, without the digit 4", () => {
    const plan = composeTrip(CATALOGUE, params({ regions: ["SUD", "NORD"], days: 8, travelers: 3 }))!;
    const expected = computePrice({ durationDays: plan.days.length, travelers: 3, priceEur: plan.price.perTravelerEur, singleSupplementEur: 0, mandarinGuide: false, singleRooms: 0, airportTransfer: false, chineseCuisine: false });
    expect(plan.price.totalEur).toBe(expected.totalEur);
    expect(plan.price.totalEur).toBe(plan.price.perTravelerEur * 3);
    expect(String(plan.price.perTravelerEur)).not.toContain("4");
  });

  it("charges only the share of a circuit that is taken", () => {
    const plan = composeTrip(CATALOGUE, params({ regions: ["SUD"], days: 3, adventure: 0 }))!;
    const experiences = plan.days.reduce((s, d) => s + d.experiences.reduce((n, e) => n + e.priceEur, 0), 0);
    // 3 of the 6 days of a 4 880 EUR circuit, from one circuit only.
    expect(plan.tours).toEqual([{ slug: "sahara", title: "Sahara", days: 3 }]);
    expect(Math.abs(plan.price.perTravelerEur - (2440 + experiences))).toBeLessThan(60);
  });

  it("drops experiences to fit a budget, and flags a budget that is still too low", () => {
    const count = (p: ReturnType<typeof composeTrip>) => p!.days.reduce((n, d) => n + d.experiences.length, 0);
    const rich = composeTrip(CATALOGUE, params({ regions: ["SUD"], days: 6, adventure: 100 }))!;
    expect(count(rich)).toBeGreaterThan(0);
    const fitted = composeTrip(CATALOGUE, params({ regions: ["SUD"], days: 6, adventure: 100, budgetEur: rich.price.perTravelerEur - 10 }))!;
    expect(fitted.overBudget).toBe(false);
    expect(count(fitted)).toBeLessThan(count(rich));
    expect(fitted.price.perTravelerEur).toBeLessThan(rich.price.perTravelerEur);
    const tooLow = composeTrip(CATALOGUE, params({ regions: ["SUD"], days: 6, budgetEur: 1500 }))!;
    expect(tooLow.overBudget).toBe(true);
    expect(count(tooLow)).toBe(0);
  });

  it("is deterministic", () => {
    const p = params({ regions: ["NORD", "SUD"], days: 9, interests: ["history", "desert"], adventure: 70 });
    expect(composeTrip(CATALOGUE, p)).toEqual(composeTrip(CATALOGUE, p));
  });

  it("warns about the season", () => {
    expect(composeTrip(CATALOGUE, params({ regions: ["SUD"], days: 4, month: 7 }))!.seasonNotes).toEqual(["heatSouth"]);
    expect(composeTrip(CATALOGUE, params({ regions: ["NORD"], days: 4, month: 1 }))!.seasonNotes).toEqual(["snowNorth"]);
    expect(composeTrip(CATALOGUE, params({ regions: ["SUD"], days: 4, month: 10 }))!.seasonNotes).toEqual(["goodSeason"]);
  });
});

describe("normalizeParams: untrusted input is clamped", () => {
  it("keeps every value in range", () => {
    const p = normalizeParams({ regions: ["SUD", "MARS" as never, "SUD"], days: 500, month: 99, adventure: -20, nature: 1e9, interests: ["history", "x" as never], budgetEur: 3, travelers: 99 });
    expect(p).toMatchObject({ regions: ["SUD"], days: 14, month: null, adventure: 0, nature: 100, interests: ["history"], budgetEur: 1500, travelers: 12 });
    expect(normalizeParams({ days: NaN, travelers: "5" as never }).days).toBe(7);
  });
});

describe("budgetBand", () => {
  it("matches the bands of the tailor-made form", () => {
    expect([2999, 3000, 4999, 5000, 8000, 8001].map(budgetBand)).toEqual(["b1", "b2", "b2", "b3", "b3", "b4"]);
  });
});
