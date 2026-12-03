import { EUR_TO_CNY, type Locale } from "./constants";

const INTL_LOCALE: Record<Locale, string> = { zh: "zh-CN", fr: "fr-FR", en: "en-GB" };

export function toIntlLocale(locale: string): string {
  return INTL_LOCALE[locale as Locale] ?? "zh-CN";
}

export function formatEur(amount: number, locale: string): string {
  return new Intl.NumberFormat(toIntlLocale(locale), {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Indicative CNY amount, rounded to the nearest 10 yuan. */
/** Millimes → dinars (the amount charged through Konnect), e.g. 41 751 TND. */
export function formatTnd(millimes: number, locale: string): string {
  return new Intl.NumberFormat(toIntlLocale(locale), {
    style: "currency",
    currency: "TND",
    currencyDisplay: "code",
    minimumFractionDigits: 0,
    maximumFractionDigits: 3,
  }).format(millimes / 1000);
}

export function formatCny(amountEur: number, locale: string): string {
  const cny = Math.round((amountEur * EUR_TO_CNY) / 10) * 10;
  return new Intl.NumberFormat(toIntlLocale(locale), {
    style: "currency",
    currency: "CNY",
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 0,
  }).format(cny);
}

export function formatDate(date: Date | string, locale: string, style: "long" | "short" = "long"): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat(toIntlLocale(locale), {
    dateStyle: style === "long" ? "long" : "medium",
    timeZone: "UTC",
  }).format(d);
}

/** Two-digit index: 1 -> "01". */
export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function splitLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
}

export function splitParagraphs(text: string): string[] {
  return text
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

/** Today at 00:00 UTC. */
export function todayUtc(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export function toDateInput(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Whole days from today (UTC) to the given date. */
export function daysUntil(date: Date): number {
  return Math.round((date.getTime() - todayUtc().getTime()) / 86_400_000);
}
