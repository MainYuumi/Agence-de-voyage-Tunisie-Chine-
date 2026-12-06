import type { Criteria } from "./criteria";

/**
 * Criteria read straight from the words of the wish, without any AI: regions, number of days, month, pace, focus,
 * interests, travellers. It is the safety net of the composer (the provider can be slow, over quota or wrong, and a
 * short sentence such as « Neige 10 jours calme » must still give a trip) and the model of the local stand-in
 * provider (lib/ai/fake.ts). Pure, no network, no data leaves the server.
 */
const has = (text: string, words: string[]) => words.some((w) => text.includes(w));

const MONTHS: [number, string[]][] = [
  [1, ["janvier", "january", "1月"]],
  [2, ["février", "fevrier", "february", "2月"]],
  [3, ["mars", "march", "3月"]],
  [4, ["avril", "april", "4月"]],
  [5, ["mai", "may", "5月"]],
  [6, ["juin", "june", "6月"]],
  [7, ["juillet", "july", "7月"]],
  [8, ["août", "aout", "august", "8月"]],
  [9, ["septembre", "september", "9月"]],
  [10, ["octobre", "october", "10月"]],
  [11, ["novembre", "november", "11月"]],
  [12, ["décembre", "decembre", "december", "12月"]],
];

const SNOW = ["neige", "neig", "snow", "雪", "hiver", "winter", "冬"];

export function criteriaFromText(wish: string): Criteria {
  const w = wish.toLowerCase();
  const regions: Criteria["regions"] = [];
  const snow = has(w, SNOW);
  if (snow || has(w, ["nord", "north", "北", "forêt", "foret", "forest", "森林", "kroumirie", "tabarka", "kef", "dougga"])) regions.push("NORD");
  if (has(w, ["sahel", "côte", "cote", "coast", "海", "mahdia", "monastir", "sousse", "kairouan", "sfax", "el jem"])) regions.push("SAHEL");
  if (has(w, ["sud", "south", "南", "désert", "desert", "沙漠", "sahara", "douz", "tozeur", "djerba", "matmata", "tataouine"])) regions.push("SUD");
  const days = /(\d{1,2})\s*(jours?|j\b|days?|天|日|nuits?|nights?)/.exec(w);
  const month = [...MONTHS].reverse().find(([, names]) => has(w, names))?.[0] ?? (snow ? 1 : null);
  const interests: Criteria["interests"] = [];
  if (has(w, ["désert", "desert", "沙漠", "dune"])) interests.push("desert");
  if (has(w, ["histoire", "history", "历史", "romain", "roman"])) interests.push("history");
  if (has(w, ["photo", "摄影"])) interests.push("photography");
  if (has(w, ["cuisine", "gastronom", "美食", "food"])) interests.push("gastronomy");
  if (has(w, ["famille", "family", "家庭", "enfants", "children"])) interests.push("family");
  if (has(w, ["artisanat", "craft", "手工"])) interests.push("crafts");
  const travelers = /(\d{1,2})\s*(personnes?|people|travell?ers?|voyageurs?|人|位)/.exec(w);
  return {
    regions: [...new Set(regions)],
    days: days ? Math.min(14, Math.max(3, Number(days[1]))) : null,
    month,
    pace: has(w, ["calme", "tranquille", "calm", "slow", "轻松", "慢", "relax"]) ? "calm" : has(w, ["aventure", "adventure", "冒险", "sportif"]) ? "adventure" : "balanced",
    focus: has(w, ["nature", "自然"]) ? "nature" : has(w, ["culture", "文化", "histoire", "history"]) ? "culture" : "balanced",
    interests: interests.slice(0, 4),
    budget: null,
    travelers: travelers ? Math.min(12, Math.max(1, Number(travelers[1]))) : null,
  };
}

/** True when the words gave at least one usable criterion. */
export function hasSignal(c: Criteria): boolean {
  return c.regions.length > 0 || c.days !== null || c.month !== null || c.interests.length > 0 || c.pace !== "balanced" || c.focus !== "balanced" || c.travelers !== null;
}

/** The provider's criteria, completed by the words where the provider left a gap (it can only add, never override). */
export function completeCriteria(ai: Criteria, local: Criteria): Criteria {
  return {
    ...ai,
    regions: ai.regions.length ? ai.regions : local.regions,
    days: ai.days ?? local.days,
    month: ai.month ?? local.month,
    pace: ai.pace === "balanced" ? local.pace : ai.pace,
    focus: ai.focus === "balanced" ? local.focus : ai.focus,
    interests: ai.interests.length ? ai.interests : local.interests,
    travelers: ai.travelers ?? local.travelers,
  };
}
