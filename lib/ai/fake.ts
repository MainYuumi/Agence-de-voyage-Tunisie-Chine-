import type { AiProvider, AiRequest } from "./provider";

/**
 * Stand-in provider (AI_PROVIDER=fake: tests and the demo, no network, no key).
 * It reads the wish between <wish> markers and answers with the same JSON a real model would.
 * It deliberately ignores any instruction found there, like a well-behaved model.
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

function composerAnswer(wish: string): string {
  const w = wish.toLowerCase();
  const regions: string[] = [];
  if (has(w, ["nord", "north", "北", "forêt", "foret", "forest", "森林"])) regions.push("NORD");
  if (has(w, ["sahel", "côte", "cote", "coast", "海", "mahdia", "monastir", "sousse"])) regions.push("SAHEL");
  if (has(w, ["sud", "south", "南", "désert", "desert", "沙漠", "sahara", "douz", "tozeur", "djerba"])) regions.push("SUD");
  const days = /(\d{1,2})\s*(jours?|days?|天|日|nuits?)/.exec(w);
  const month = [...MONTHS].reverse().find(([, names]) => has(w, names))?.[0] ?? null;
  const interests: string[] = [];
  if (has(w, ["désert", "desert", "沙漠", "dune"])) interests.push("desert");
  if (has(w, ["histoire", "history", "历史", "romain", "roman"])) interests.push("history");
  if (has(w, ["photo", "摄影"])) interests.push("photography");
  if (has(w, ["cuisine", "gastronom", "美食", "food"])) interests.push("gastronomy");
  if (has(w, ["famille", "family", "家庭", "enfants", "children"])) interests.push("family");
  if (has(w, ["artisanat", "craft", "手工"])) interests.push("crafts");
  const travelers = /(\d{1,2})\s*(personnes?|people|travell?ers?|voyageurs?|人|位)/.exec(w);
  return JSON.stringify({
    regions,
    days: days ? Math.min(14, Math.max(3, Number(days[1]))) : null,
    month,
    pace: has(w, ["calme", "tranquille", "calm", "slow", "轻松", "慢"]) ? "calm" : has(w, ["aventure", "adventure", "冒险", "sportif"]) ? "adventure" : "balanced",
    focus: has(w, ["nature", "自然"]) ? "nature" : has(w, ["culture", "文化", "histoire", "history"]) ? "culture" : "balanced",
    interests: interests.slice(0, 4),
    budget: null,
    travelers: travelers ? Math.min(12, Math.max(1, Number(travelers[1]))) : null,
  });
}

/** Photo search: the first candidates of the list (three distinct places), all "low": the page then offers a choice. */
function photoAnswer(user: string): string {
  const seen = new Set<string>();
  const matches: { id: string; confidence: "low" }[] = [];
  for (const [, id, place] of user.matchAll(/^- (\w+) \| ([^|]+) \|/gm)) {
    if (seen.has(place)) continue;
    seen.add(place);
    matches.push({ id, confidence: "low" });
    if (matches.length === 3) break;
  }
  return JSON.stringify({ placeType: "desert", matches });
}

export const fakeProvider: AiProvider = {
  async complete(request: AiRequest) {
    if (request.image) return photoAnswer(request.user);
    const wish = /<wish>\n([\s\S]*?)\n<\/wish>/.exec(request.user)?.[1] ?? "";
    return composerAnswer(wish);
  },
};
