import type { LangSuffix } from "@/lib/lang-status";

/** Paths of every error in a react-hook-form error tree. */
export function errorPaths(errors: unknown, prefix = ""): string[] {
  if (!errors || typeof errors !== "object") return [];
  if ("message" in errors && typeof (errors as { message: unknown }).message === "string") return [prefix];
  return Object.entries(errors).flatMap(([k, v]) => errorPaths(v, prefix ? `${prefix}.${k}` : k));
}

/** Language (if any) whose field has the first error, so the tab can be switched to it. */
export function firstErrorLang(paths: string[], preferred: LangSuffix): LangSuffix | null {
  const langs = paths.map((p) => /(Zh|Fr|En)$/.exec(p.split(".").pop() ?? "")?.[1] as LangSuffix | undefined).filter((l): l is LangSuffix => Boolean(l));
  if (langs.length === 0) return null;
  return langs.includes(preferred) ? preferred : langs[0];
}
