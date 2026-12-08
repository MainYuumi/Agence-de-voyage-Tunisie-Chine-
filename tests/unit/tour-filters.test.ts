import { describe, expect, it } from "vitest";
import { filterTours, parseTourFilters, type TourFacts } from "@/lib/tour-filters";

const tour = (id: string, over: Partial<TourFacts> = {}): TourFacts & { id: string } => ({
  id,
  region: "SUD",
  theme: "desert",
  durationDays: 7,
  priceEur: 4000,
  featured: false,
  sortOrder: 0,
  ...over,
});

const catalogue = [
  tour("nord", { region: "NORD", theme: "forest", durationDays: 5, priceEur: 3000, sortOrder: 1 }),
  tour("sahel", { region: "SAHEL", theme: "coast", durationDays: 8, priceEur: 5000, sortOrder: 2 }),
  tour("sud", { region: "SUD", theme: "desert", durationDays: 10, priceEur: 7000, sortOrder: 3, featured: true }),
  tour("trois", { region: "TROIS", theme: "grand", durationDays: 12, priceEur: 9000, sortOrder: 4 }),
];
const ids = (list: { id: string }[]) => list.map((t) => t.id);

describe("filterTours", () => {
  it("default order: featured first, then the catalogue order", () => {
    expect(ids(filterTours(catalogue, {}))).toEqual(["sud", "nord", "sahel", "trois"]);
  });

  it("a region also lists the grand tour that crosses all three", () => {
    expect(ids(filterTours(catalogue, { region: "NORD" }))).toEqual(["nord", "trois"]);
    expect(ids(filterTours(catalogue, { region: "SUD" }))).toEqual(["sud", "trois"]);
  });

  it("filters by season (a tour lists the seasons it suits, comma-separated)", () => {
    const seasonal = [
      tour("kef", { region: "NORD", seasons: "snow,winter,spring", sortOrder: 1 }),
      tour("coast", { region: "SAHEL", seasons: "spring,summer,autumn", sortOrder: 2 }),
      tour("dunes", { region: "SUD", seasons: "autumn,winter,spring,desert", sortOrder: 3 }),
      tour("untagged", { sortOrder: 4 }),
    ];
    expect(ids(filterTours(seasonal, { season: "snow" }))).toEqual(["kef"]);
    expect(ids(filterTours(seasonal, { season: "summer" }))).toEqual(["coast"]);
    expect(ids(filterTours(seasonal, { season: "desert" }))).toEqual(["dunes"]);
    expect(ids(filterTours(seasonal, { season: "spring" }))).toEqual(["kef", "coast", "dunes"]);
    // Region and season combine; "winter" does not match "snow" nor the reverse.
    expect(ids(filterTours(seasonal, { region: "SUD", season: "winter" }))).toEqual(["dunes"]);
    expect(ids(filterTours(seasonal, { season: "winter" }))).toEqual(["kef", "dunes"]);
  });

  it("duration and budget bands", () => {
    expect(ids(filterTours(catalogue, { duration: "short" }))).toEqual(["nord"]);
    expect(ids(filterTours(catalogue, { duration: "medium" }))).toEqual(["sahel"]);
    expect(ids(filterTours(catalogue, { duration: "long" }))).toEqual(["sud", "trois"]);
    expect(ids(filterTours(catalogue, { budget: "low" }))).toEqual(["nord"]);
    expect(ids(filterTours(catalogue, { budget: "mid" }))).toEqual(["sahel"]);
    expect(ids(filterTours(catalogue, { budget: "high" }))).toEqual(["sud", "trois"]);
  });

  it("sorts by price and by duration", () => {
    expect(ids(filterTours(catalogue, { sort: "price-asc" }))).toEqual(["nord", "sahel", "sud", "trois"]);
    expect(ids(filterTours(catalogue, { sort: "price-desc" }))).toEqual(["trois", "sud", "sahel", "nord"]);
    expect(ids(filterTours(catalogue, { sort: "duration" }))).toEqual(["nord", "sahel", "sud", "trois"]);
  });

  it("does not change the list it is given", () => {
    const copy = [...catalogue];
    filterTours(catalogue, { sort: "price-desc" });
    expect(catalogue).toEqual(copy);
  });
});

describe("parseTourFilters", () => {
  it("keeps known values and drops the rest", () => {
    const f = parseTourFilters(new URLSearchParams("region=SUD&theme=nope&season=snow&duration=long&budget=x&sort=price-asc"));
    expect(f).toEqual({ region: "SUD", theme: undefined, season: "snow", duration: "long", budget: undefined, sort: "price-asc" });
    expect(parseTourFilters(new URLSearchParams("season=monsoon")).season).toBeUndefined();
  });
});

describe("circuits d'un lieu (recherche par photo)", () => {
  const withSlugs = catalogue.map((t) => ({ ...t, slug: `${t.id}-slug` }));

  it("?circuits= ne garde que ces circuits, ?lieu= n'est lu qu'avec eux", () => {
    const f = parseTourFilters(new URLSearchParams("circuits=nord-slug,sud-slug&lieu=Douz"));
    expect(f.slugs).toEqual(["nord-slug", "sud-slug"]);
    expect(f.place).toBe("Douz");
    expect(ids(filterTours(withSlugs, f))).toEqual(["sud", "nord"]);
    expect(parseTourFilters(new URLSearchParams("lieu=Douz")).place).toBeUndefined();
  });

  it("les identifiants invalides sont ignorés", () => {
    expect(parseTourFilters(new URLSearchParams("circuits=../x,<b>,ok-1")).slugs).toEqual(["ok-1"]);
    expect(parseTourFilters(new URLSearchParams("circuits=%3Cb%3E")).slugs).toBeUndefined();
  });
});
