import type { Locale } from "./constants";

const SUFFIX = { zh: "Zh", fr: "Fr", en: "En" } as const;

type Translatable<K extends string> = { [P in `${K}Zh` | `${K}Fr` | `${K}En`]: string };

/** Localized variant of a field: tr(tour, "title", "fr") -> tour.titleFr, falling back to Chinese. */
export function tr<K extends string>(obj: Translatable<K>, key: K, locale: string): string {
  const suffix = SUFFIX[locale as Locale] ?? SUFFIX.zh;
  const value = obj[`${key}${suffix}` as keyof Translatable<K>];
  return value || obj[`${key}Zh` as keyof Translatable<K>];
}

/** Value from a { zh, fr, en } record. */
export function pick<T>(record: Record<Locale, T>, locale: string): T {
  return record[locale as Locale] ?? record.zh;
}
