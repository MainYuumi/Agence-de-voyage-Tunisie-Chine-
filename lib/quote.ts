/**
 * "Demander un devis": while online payment is closed (no Konnect keys), the booking module of a tour
 * sends the visitor to the bespoke form, filled in with the tour, the dates and the travellers.
 * Pure functions, shared by the tour page widget (link) and the form (prefill).
 */
import { MAX_TRAVELERS } from "./constants";

export type QuoteChoice = { tour: string; date: string; travelers: number; guide?: boolean; singles?: number; transfer?: boolean; cuisine?: boolean };

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function quoteQuery(q: QuoteChoice): string {
  const p = new URLSearchParams({ tour: q.tour, date: q.date, travelers: String(q.travelers) });
  if (q.guide) p.set("guide", "1");
  if (q.singles && q.singles > 0) p.set("singles", String(q.singles));
  if (q.transfer) p.set("transfer", "1");
  if (q.cuisine) p.set("cuisine", "1");
  return p.toString();
}

function addDaysIso(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export type QuotePrefill = { startDate: string; endDate: string; adults: number; message: string };

/**
 * Values for the form from `?tour=…&date=…&travelers=…`. Unknown tour or malformed date: null (the form stays empty).
 * `tours`: slug → title shown to the visitor and number of days of every published tour.
 * The message is written in French: it is read by the agency.
 */
export function readQuote(params: { get(name: string): string | null }, tours: Record<string, { label: string; days: number }>): QuotePrefill | null {
  const slug = params.get("tour");
  const tour = slug ? tours[slug] : undefined;
  const date = params.get("date");
  if (!slug || !tour || !date || !DATE.test(date) || Number.isNaN(Date.parse(date))) return null;
  const travelers = Math.min(MAX_TRAVELERS, Math.max(1, Math.trunc(Number(params.get("travelers"))) || 2));
  const singles = Math.min(travelers, Math.max(0, Math.trunc(Number(params.get("singles"))) || 0));
  const options = [
    params.get("guide") === "1" ? "guide mandarinophone" : null,
    params.get("transfer") === "1" ? "transfert aéroport" : null,
    params.get("cuisine") === "1" ? "cuisine chinoise" : null,
    singles > 0 ? `${singles} chambre${singles > 1 ? "s" : ""} individuelle${singles > 1 ? "s" : ""}` : null,
  ].filter(Boolean);
  const message = [`Demande de devis · circuit : ${tour.label} (${slug})`, `Départ : ${date} · ${travelers} voyageur${travelers > 1 ? "s" : ""}`, options.length ? `Options : ${options.join(", ")}` : null]
    .filter(Boolean)
    .join("\n");
  return { startDate: date, endDate: addDaysIso(date, Math.max(1, tour.days - 1)), adults: travelers, message };
}
