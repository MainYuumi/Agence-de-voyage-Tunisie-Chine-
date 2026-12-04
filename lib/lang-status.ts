export const EDITOR_LANGS = [
  { suffix: "Zh", label: "中文", lang: "zh-Hans", name: "chinois" },
  { suffix: "Fr", label: "FR", lang: "fr", name: "français" },
  { suffix: "En", label: "EN", lang: "en", name: "anglais" },
] as const;
export type LangSuffix = (typeof EDITOR_LANGS)[number]["suffix"];

/**
 * Whether each language is complete: every translatable field (a key ending in
 * Zh, Fr or En, at any depth, including the days and images of a circuit) is
 * non-empty. Returns the keys that are empty so the form can point at them.
 */
export function langStatus(values: unknown): Record<LangSuffix, { complete: boolean; missing: string[] }> {
  const missing: Record<LangSuffix, string[]> = { Zh: [], Fr: [], En: [] };
  const walk = (node: unknown, path: string) => {
    if (Array.isArray(node)) node.forEach((v, i) => walk(v, `${path}.${i}`));
    else if (node && typeof node === "object") {
      for (const [key, value] of Object.entries(node)) {
        const sub = path ? `${path}.${key}` : key;
        const m = /(Zh|Fr|En)$/.exec(key);
        if (m && typeof value === "string") {
          if (!value.trim()) missing[m[1] as LangSuffix].push(sub);
        } else walk(value, sub);
      }
    }
  };
  walk(values, "");
  return {
    Zh: { complete: missing.Zh.length === 0, missing: missing.Zh },
    Fr: { complete: missing.Fr.length === 0, missing: missing.Fr },
    En: { complete: missing.En.length === 0, missing: missing.En },
  };
}
