import { INTERESTS, MAX_TRAVELERS, REGIONS, type Interest, type Region } from "../constants";
import { computePrice, type PriceBreakdown } from "../pricing";
import type { Criteria } from "./criteria";

/**
 * Trip assembly. Pure and deterministic: it needs no database and no network, so the composer page runs it in the
 * browser on every slider move (no call to the AI), and the server runs the very same function when it records a
 * request. Everything comes from real circuits, days and experiences; the price comes from lib/pricing.
 */

/** What the composer reads from the database, already in the visitor's language. */
export type CatalogueDay = { dayNumber: number; title: string; place: string; lat: number; lng: number; /** Recommended address for the night (name only), when the circuit has one. */ lodging?: string };
export type CatalogueTour = {
  slug: string;
  title: string;
  region: string;
  theme: string;
  durationDays: number;
  priceEur: number;
  photos: { src: string; alt: string }[];
  days: CatalogueDay[];
};
export type CatalogueExperience = {
  slug: string;
  title: string;
  place: string;
  region: string;
  durationHours: number;
  priceEur: number;
  photo: { src: string; alt: string };
  /** Lower-case English words of the title and description, used to match interests. */
  keywords: string;
};
export type Catalogue = { tours: CatalogueTour[]; experiences: CatalogueExperience[] };

export type ComposeParams = {
  regions: Region[];
  days: number;
  month: number | null;
  /** 0 calm … 100 adventure. */
  adventure: number;
  /** 0 culture … 100 nature. */
  nature: number;
  interests: Interest[];
  /** Per traveller, in euros; null: no limit. */
  budgetEur: number | null;
  travelers: number;
};

export const LIMITS = { minDays: 3, maxDays: 14, minBudget: 1500, maxBudget: 12000, budgetStep: 500 } as const;

export type PlanExperience = { slug: string; title: string; place: string; priceEur: number; photo: { src: string; alt: string } };
export type PlanDay = {
  day: number;
  region: Region;
  title: string;
  place: string;
  lat: number;
  lng: number;
  tourSlug: string;
  lodging?: string;
  photo: { src: string; alt: string };
  experiences: PlanExperience[];
};
export type SeasonNote = "heatSouth" | "snowNorth" | "goodSeason";
export type Plan = {
  days: PlanDay[];
  regions: Region[];
  /** Circuits the days come from, in order, with the number of days taken. */
  tours: { slug: string; title: string; days: number }[];
  price: { perTravelerEur: number; totalEur: number; breakdown: PriceBreakdown };
  overBudget: boolean;
  /** Fewer days than asked: the catalogue has no more for these regions. */
  shortBy: number;
  seasonNotes: SeasonNote[];
};

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Cursors and fields of the composer from what the AI understood. */
export function paramsFromCriteria(c: Criteria): ComposeParams {
  const regions = c.regions.length ? c.regions : [];
  const days = c.days ?? (regions.length === 3 ? 10 : regions.length === 2 ? 8 : 6);
  const cap = { b1: 3000, b2: 5000, b3: 8000, b4: null } as const;
  return {
    regions,
    days: clamp(days, LIMITS.minDays, LIMITS.maxDays),
    month: c.month,
    adventure: { calm: 20, balanced: 50, adventure: 85 }[c.pace],
    nature: { culture: 15, balanced: 50, nature: 85 }[c.focus],
    interests: c.interests,
    budgetEur: c.budget ? cap[c.budget] : null,
    travelers: clamp(c.travelers ?? 2, 1, MAX_TRAVELERS),
  };
}

/** Parameters rebuilt from untrusted input (a request from the browser): every value is clamped. */
export function normalizeParams(p: Partial<ComposeParams>): ComposeParams {
  const num = (v: unknown, fallback: number) => (typeof v === "number" && Number.isFinite(v) ? v : fallback);
  const budget = p.budgetEur == null ? null : clamp(Math.round(num(p.budgetEur, LIMITS.maxBudget)), LIMITS.minBudget, LIMITS.maxBudget);
  const month = p.month == null ? null : Math.round(num(p.month, 0));
  return {
    regions: [...new Set((p.regions ?? []).filter((r): r is Region => (REGIONS as readonly string[]).includes(r)))],
    days: clamp(Math.round(num(p.days, 7)), LIMITS.minDays, LIMITS.maxDays),
    month: month && month >= 1 && month <= 12 ? month : null,
    adventure: clamp(Math.round(num(p.adventure, 50)), 0, 100),
    nature: clamp(Math.round(num(p.nature, 50)), 0, 100),
    interests: [...new Set((p.interests ?? []).filter((i): i is Interest => (INTERESTS as readonly string[]).includes(i)))].slice(0, 4),
    budgetEur: budget,
    travelers: clamp(Math.round(num(p.travelers, 2)), 1, MAX_TRAVELERS),
  };
}

/**
 * Prices avoid the digit 4 (CLAUDE.md): the nearest number without one (the higher on a tie), in steps of ten for
 * a round number. A slice of a circuit price (4 067 EUR) becomes 3 990, not a jump to 5 000.
 */
export function avoidFour(n: number): number {
  const value = Math.round(n);
  if (!String(value).includes("4")) return value;
  const step = value % 10 === 0 ? 10 : 1;
  for (let d = step; d <= value + 10_000; d += step) {
    if (!String(value + d).includes("4")) return value + d;
    if (value - d >= 0 && !String(value - d).includes("4")) return value - d;
  }
  return value;
}

/** Region of a stop by latitude (only used to cut the grand tour, which crosses all three). */
export function regionOfLat(lat: number): Region {
  return lat >= 36 ? "NORD" : lat >= 34.5 ? "SAHEL" : "SUD";
}
const ORDER: Record<Region, number> = { NORD: 0, SAHEL: 1, SUD: 2 };

/** 0 = culture, 1 = nature, by circuit theme. */
const THEME_NATURE: Record<string, number> = { desert: 1, forest: 1, oasis: 0.8, coast: 0.6, island: 0.5, grand: 0.5, ksour: 0.4, heritage: 0 };
const INTEREST_THEMES: Record<Interest, string[]> = {
  desert: ["desert", "oasis", "ksour", "grand"],
  architecture: ["ksour", "heritage", "island"],
  history: ["heritage", "ksour", "grand"],
  crafts: ["island", "heritage", "ksour"],
  gastronomy: ["coast", "island", "grand"],
  photography: ["desert", "ksour", "oasis", "coast"],
  wellbeing: ["coast", "oasis", "island"],
  family: ["coast", "island", "desert"],
};
const INTEREST_WORDS: Record<Interest, string[]> = {
  desert: ["desert", "dune", "bivouac", "camp", "camel", "oasis", "palm"],
  architecture: ["ksar", "ksour", "troglodyt", "architecture", "granar", "medina"],
  history: ["roman", "amphitheat", "antique", "ruin", "kairouan", "mosque", "history", "ribat"],
  crafts: ["pottery", "potter", "craft", "carpet", "weav", "artisan", "makroudh"],
  gastronomy: ["cook", "dinner", "dates", "food", "taste", "meal", "pastr", "harvest"],
  photography: ["photo", "sunrise", "sunset", "balloon", "view"],
  wellbeing: ["hammam", "spa", "relax", "massage", "rest"],
  family: ["family", "children", "boat", "sea", "kids"],
};
const NATURE_WORDS = ["forest", "oak", "hike", "walk", "sea", "boat", "dune", "oasis", "balloon", "camel", "palm", "harvest", "fishermen", "desert"];
const CULTURE_WORDS = ["roman", "amphitheat", "pottery", "potter", "carpet", "concert", "dinner", "kairouan", "cook", "souk", "mosque", "troglodyt"];

type Segment = { tour: CatalogueTour; region: Region; days: CatalogueDay[]; perDayEur: number };

/** A circuit is one segment; the grand tour is cut into one per region it crosses (by latitude). */
function segmentsOf(tour: CatalogueTour): Segment[] {
  const perDayEur = tour.priceEur / Math.max(1, tour.durationDays);
  const days = [...tour.days].sort((a, b) => a.dayNumber - b.dayNumber);
  if (!days.length) return [];
  if (tour.region !== "TROIS") {
    return (REGIONS as readonly string[]).includes(tour.region) ? [{ tour, region: tour.region as Region, days, perDayEur }] : [];
  }
  const out: Segment[] = [];
  for (const d of days) {
    const region = regionOfLat(d.lat);
    const last = out[out.length - 1];
    if (last && last.region === region) last.days.push(d);
    else out.push({ tour, region, days: [d], perDayEur });
  }
  return out;
}

const affinity = (words: string[], text: string) => words.filter((w) => text.includes(w)).length;

function segmentScore(s: Segment, p: ComposeParams, quota: number): number {
  const natureOfTheme = THEME_NATURE[s.tour.theme] ?? 0.5;
  const interest = p.interests.length ? p.interests.filter((i) => INTEREST_THEMES[i].includes(s.tour.theme)).length / p.interests.length : 0.5;
  const focus = 1 - Math.abs(natureOfTheme - p.nature / 100);
  // A segment long enough for the quota is cut short; a shorter one needs a second circuit to be patched.
  const length = Math.min(1, s.days.length / Math.max(quota, 1));
  return interest * 2.2 + focus * 1.6 + length * 2.4 + (s.region === s.tour.region ? 0.1 : 0);
}

/** Days per region: as evenly as possible, never fewer than two when the trip is long enough. */
function quotas(regions: Region[], days: number): Map<Region, number> {
  const base = Math.floor(days / regions.length);
  const extra = days - base * regions.length;
  const out = new Map<Region, number>();
  regions.forEach((r, i) => out.set(r, base + (i < extra ? 1 : 0)));
  return out;
}

function experienceScore(e: CatalogueExperience, p: ComposeParams): number {
  const interest = p.interests.reduce((n, i) => n + affinity(INTEREST_WORDS[i], e.keywords), 0);
  const nature = affinity(NATURE_WORDS, e.keywords);
  const culture = affinity(CULTURE_WORDS, e.keywords);
  const lean = ((p.nature - 50) / 50) * (nature - culture) * 0.5;
  // Adventurous: longer outings; calm: short ones.
  const effort = ((p.adventure - 50) / 50) * (clamp(e.durationHours, 1, 8) - 4) * 0.2;
  return interest * 1.5 + lean + effort;
}

function seasonNotes(month: number | null, regions: Region[]): SeasonNote[] {
  if (!month) return [];
  const notes: SeasonNote[] = [];
  if (regions.includes("SUD") && month >= 6 && month <= 9) notes.push("heatSouth");
  if (regions.includes("NORD") && (month === 12 || month <= 2)) notes.push("snowNorth");
  if (!notes.length && [3, 4, 5, 10, 11].includes(month)) notes.push("goodSeason");
  return notes;
}

function priceOf(perTravelerEur: number, p: ComposeParams, days: number) {
  const breakdown = computePrice({
    durationDays: days,
    travelers: p.travelers,
    priceEur: perTravelerEur,
    singleSupplementEur: 0,
    mandarinGuide: false,
    singleRooms: 0,
    airportTransfer: false,
    chineseCuisine: false,
  });
  return { perTravelerEur, totalEur: breakdown.totalEur, breakdown };
}

/** Assembles a trip from the catalogue; returns null when no circuit matches the regions. */
export function composeTrip(catalogue: Catalogue, rawParams: ComposeParams): Plan | null {
  const p = normalizeParams(rawParams);
  const segments = catalogue.tours.flatMap(segmentsOf);
  const available = new Set(segments.map((s) => s.region));

  // No region given: the best-fitting ones for the length (one up to five days, two up to eight, otherwise three).
  let regions = p.regions.filter((r) => available.has(r));
  if (!regions.length) {
    const wanted = p.days <= 5 ? 1 : p.days <= 8 ? 2 : 3;
    const ranked = [...available].sort((a, b) => {
      const best = (r: Region) => Math.max(...segments.filter((s) => s.region === r).map((s) => segmentScore(s, p, Math.ceil(p.days / wanted))));
      return best(b) - best(a);
    });
    regions = ranked.slice(0, wanted);
  }
  if (!regions.length) return null;
  regions = [...regions].sort((a, b) => ORDER[a] - ORDER[b]);

  // Never fewer than two days in a region, so a short trip across three regions keeps only the first two it can.
  while (regions.length > 1 && p.days < regions.length * 2) regions = regions.slice(0, -1);

  const photoUsed = new Set<string>();
  const nextPhoto = (tour: CatalogueTour, index: number) => {
    const pool = tour.photos;
    const pick = pool.find((ph, i) => i >= index % Math.max(pool.length, 1) && !photoUsed.has(ph.src)) ?? pool.find((ph) => !photoUsed.has(ph.src)) ?? pool[index % pool.length];
    if (pick) photoUsed.add(pick.src);
    return pick ?? { src: "", alt: tour.title };
  };

  const quota = quotas(regions, p.days);
  const usedDays = new Set<string>();
  const taken: { region: Region; tour: CatalogueTour; day: CatalogueDay }[] = [];
  const takenPerTour = new Map<string, { tour: CatalogueTour; days: number; region: Region }>();

  const takeFrom = (region: Region, want: number) => {
    let missing = want;
    const pool = segments.filter((s) => s.region === region);
    while (missing > 0) {
      const candidates = pool
        .map((s) => ({ s, rest: s.days.filter((d) => !usedDays.has(`${s.tour.slug}:${d.dayNumber}`)) }))
        .filter((c) => c.rest.length > 0)
        .sort((a, b) => segmentScore({ ...b.s, days: b.rest }, p, missing) - segmentScore({ ...a.s, days: a.rest }, p, missing) || a.s.tour.slug.localeCompare(b.s.tour.slug));
      const best = candidates[0];
      if (!best) return missing;
      for (const day of best.rest.slice(0, missing)) {
        usedDays.add(`${best.s.tour.slug}:${day.dayNumber}`);
        taken.push({ region, tour: best.s.tour, day });
        const entry = takenPerTour.get(best.s.tour.slug) ?? { tour: best.s.tour, days: 0, region };
        entry.days += 1;
        takenPerTour.set(best.s.tour.slug, entry);
        missing -= 1;
      }
    }
    return 0;
  };

  let leftover = 0;
  for (const region of regions) leftover += takeFrom(region, quota.get(region) ?? 0);
  // A region ran out of days: the others lend theirs.
  for (const region of regions) {
    if (leftover <= 0) break;
    leftover = takeFrom(region, leftover);
  }
  if (!taken.length) return null;

  // Order: north to south, then the circuit's own order.
  taken.sort((a, b) => ORDER[a.region] - ORDER[b.region] || a.tour.slug.localeCompare(b.tour.slug) || a.day.dayNumber - b.day.dayNumber);
  const days: PlanDay[] = taken.map((t, i) => ({
    day: i + 1,
    region: t.region,
    title: t.day.title,
    place: t.day.place,
    lat: t.day.lat,
    lng: t.day.lng,
    tourSlug: t.tour.slug,
    ...(t.day.lodging ? { lodging: t.day.lodging } : {}),
    photo: nextPhoto(t.tour, t.day.dayNumber - 1),
    experiences: [],
  }));

  // Experiences: more of them, and longer, for an adventurous trip. Chosen by interests, kept to the regions visited.
  const planRegions = [...new Set(days.map((d) => d.region))];
  const wantedExperiences = Math.round(days.length * (0.1 + 0.5 * (p.adventure / 100)));
  const ranked = catalogue.experiences
    .filter((e) => (planRegions as string[]).includes(e.region))
    .map((e) => ({ e, score: experienceScore(e, p) }))
    .sort((a, b) => b.score - a.score || a.e.slug.localeCompare(b.e.slug))
    .slice(0, wantedExperiences);
  const perDayMax = p.adventure > 66 ? 2 : 1;
  const chosen: { e: CatalogueExperience; score: number; day: PlanDay }[] = [];
  for (const entry of ranked) {
    // The emptiest day of its region, the later one on a tie (the first day is the arrival).
    const host = days
      .filter((d) => d.region === entry.e.region && d.experiences.length < perDayMax)
      .sort((a, b) => a.experiences.length - b.experiences.length || b.day - a.day)[0];
    if (!host) continue;
    host.experiences.push({ slug: entry.e.slug, title: entry.e.title, place: entry.e.place, priceEur: entry.e.priceEur, photo: entry.e.photo });
    chosen.push({ ...entry, day: host });
  }

  const tourPrice = () => [...takenPerTour.values()].reduce((sum, t) => sum + Math.round(t.tour.priceEur * (t.days / t.tour.durationDays)), 0);
  const experiencePrice = () => days.reduce((sum, d) => sum + d.experiences.reduce((s, e) => s + e.priceEur, 0), 0);
  const perTraveler = () => avoidFour(Math.round((tourPrice() + experiencePrice()) / 10) * 10);

  // Budget: drop the experiences that please least, one by one, until it fits.
  chosen.sort((a, b) => a.score - b.score);
  while (p.budgetEur !== null && perTraveler() > p.budgetEur && chosen.length) {
    const drop = chosen.shift()!;
    drop.day.experiences = drop.day.experiences.filter((x) => x.slug !== drop.e.slug);
  }

  const perTravelerEur = perTraveler();
  return {
    days,
    regions: planRegions,
    tours: [...takenPerTour.values()].map((t) => ({ slug: t.tour.slug, title: t.tour.title, days: t.days })),
    price: priceOf(perTravelerEur, p, days.length),
    overBudget: p.budgetEur !== null && perTravelerEur > p.budgetEur,
    shortBy: Math.max(0, p.days - days.length),
    seasonNotes: seasonNotes(p.month, planRegions),
  };
}

/** Budget band of a price per traveller, for the tailor-made request (same bands as the form). */
export function budgetBand(perTravelerEur: number): "b1" | "b2" | "b3" | "b4" {
  return perTravelerEur < 3000 ? "b1" : perTravelerEur < 5000 ? "b2" : perTravelerEur <= 8000 ? "b3" : "b4";
}
