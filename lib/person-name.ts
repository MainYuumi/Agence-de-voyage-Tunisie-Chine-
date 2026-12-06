/**
 * Names as people type them: "ZHAO LIN", "marie dupont" or "Zhao Lin". Latin names that are all capitals or all lower case
 * are given an initial capital on each part (hyphens and apostrophes included); mixed case is left alone, and so are
 * Chinese names (no case).
 */
export function formatPersonName(raw: string | null | undefined): string {
  const name = (raw ?? "").trim().replace(/\s+/g, " ");
  if (!name || !/[A-Za-zÀ-ÿ]/.test(name)) return name;
  const letters = name.replace(/[^A-Za-zÀ-ÿ]/g, "");
  if (letters !== letters.toUpperCase() && letters !== letters.toLowerCase()) return name;
  return name
    .toLocaleLowerCase("fr")
    .replace(/(^|[\s\-'’])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toLocaleUpperCase("fr"));
}

/** First name for a greeting. "ZHAO Lin" (surname in capitals) gives "Lin"; a Chinese name is kept whole. */
export function firstName(raw: string | null | undefined): string {
  const name = formatPersonName(raw);
  const parts = (raw ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2 || !/[A-Za-zÀ-ÿ]/.test(name)) return name;
  const shouty = parts.findIndex((p) => p.length > 1 && p === p.toUpperCase() && p !== p.toLowerCase());
  const mixed = parts.findIndex((p) => p !== p.toUpperCase() && p !== p.toLowerCase());
  if (shouty >= 0 && mixed >= 0) return formatPersonName(parts[mixed]);
  return formatPersonName(parts[0]);
}

/** Up to two letters for an avatar. */
export function initials(raw: string | null | undefined): string {
  const name = formatPersonName(raw);
  if (!name) return "?";
  if (!/[A-Za-zÀ-ÿ]/.test(name)) return Array.from(name.replace(/\s/g, "")).slice(0, 2).join("");
  const parts = name.split(/\s+/).filter(Boolean);
  const pick = parts.length > 1 ? [parts[0], parts[parts.length - 1]] : [parts[0]];
  return pick.map((p) => Array.from(p)[0]?.toLocaleUpperCase("fr") ?? "").join("");
}
