import { REGIONS, SEASONS, THEMES } from "./constants";

export type TourFilterValues = {
  region?: string;
  theme?: string;
  season?: string; // one of SEASONS
  duration?: string; // short | medium | long
  budget?: string; // low | mid | high
  sort?: string; // featured | price-asc | price-desc | duration
  /** Only these circuits (`?circuits=a,b`), from the photo search of the launcher panel. */
  slugs?: string[];
  /** Name of the place they lead to (`?lieu=`), shown above the list; not a filter by itself. */
  place?: string;
};

/** What the filters need to know about a tour (plain data: safe to send to the browser). */
export type TourFacts = {
  slug?: string;
  region: string;
  theme: string;
  /** Comma-separated SEASONS (empty = no indication). */
  seasons?: string;
  durationDays: number;
  priceEur: number;
  featured: boolean;
  sortOrder: number;
};

const DURATIONS = ["short", "medium", "long"];
const BUDGETS = ["low", "mid", "high"];
const SORTS = ["featured", "price-asc", "price-desc", "duration"];

/** Query-string values that are not in the known lists are ignored. */
export function parseTourFilters(params: URLSearchParams): TourFilterValues {
  const one = (name: string, allowed: readonly string[]) => {
    const v = params.get(name);
    return v && allowed.includes(v) ? v : undefined;
  };
  const slugs = (params.get("circuits") ?? "")
    .split(",")
    .filter((x) => /^[a-z0-9-]{1,80}$/.test(x))
    .slice(0, 20);
  const place = (params.get("lieu") ?? "").trim().slice(0, 80);
  return {
    slugs: slugs.length ? slugs : undefined,
    place: slugs.length && place ? place : undefined,
    region: one("region", REGIONS),
    theme: one("theme", THEMES),
    season: one("season", SEASONS),
    duration: one("duration", DURATIONS),
    budget: one("budget", BUDGETS),
    sort: one("sort", SORTS),
  };
}

function matches(t: TourFacts, f: TourFilterValues): boolean {
  if (f.slugs && !f.slugs.includes(t.slug ?? "")) return false;
  // A region also lists the grand tour that crosses all three.
  if (f.region && t.region !== f.region && t.region !== "TROIS") return false;
  if (f.theme && t.theme !== f.theme) return false;
  if (f.season && !(t.seasons ?? "").split(",").includes(f.season)) return false;
  if (f.duration === "short" && t.durationDays > 6) return false;
  if (f.duration === "medium" && (t.durationDays < 7 || t.durationDays > 8)) return false;
  if (f.duration === "long" && t.durationDays < 9) return false;
  if (f.budget === "low" && t.priceEur >= 3500) return false;
  if (f.budget === "mid" && (t.priceEur < 3500 || t.priceEur > 6000)) return false;
  if (f.budget === "high" && t.priceEur <= 6000) return false;
  return true;
}

/** Filtered then sorted copy of the list (same rules the catalogue always had). */
export function filterTours<T extends TourFacts>(tours: readonly T[], f: TourFilterValues): T[] {
  const byCatalogue = (a: T, b: T) => Number(b.featured) - Number(a.featured) || a.sortOrder - b.sortOrder;
  const compare =
    f.sort === "price-asc"
      ? (a: T, b: T) => a.priceEur - b.priceEur
      : f.sort === "price-desc"
        ? (a: T, b: T) => b.priceEur - a.priceEur
        : f.sort === "duration"
          ? (a: T, b: T) => a.durationDays - b.durationDays
          : byCatalogue;
  return tours.filter((t) => matches(t, f)).sort(compare);
}
