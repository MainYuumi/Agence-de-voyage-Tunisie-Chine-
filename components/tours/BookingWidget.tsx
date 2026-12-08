"use client";

import { useMemo, useState } from "react";
import { ArrowRight, CalendarDays, Minus, Plus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { computePrice, OPTION_PRICES } from "@/lib/pricing";
import { formatCny, formatEur } from "@/lib/format";
import { MAX_TRAVELERS, MIN_LEAD_DAYS } from "@/lib/constants";
import { quoteQuery } from "@/lib/quote";

type Props = {
  tour: { slug: string; priceEur: number; singleSupplementEur: number; durationDays: number };
  minDate: string;
  /** Online booking is closed (no payment keys): the same choices lead to a quote request. */
  quote?: boolean;
};

/**
 * Live price preview. The amount is recomputed on the server at every step;
 * this widget only builds the query string for the summary page.
 */
export function BookingWidget({ tour, minDate, quote = false }: Props) {
  const t = useTranslations("bookingWidget");
  const o = useTranslations("options");
  const c = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();

  const [date, setDate] = useState("");
  const [travelers, setTravelers] = useState(2);
  const [guide, setGuide] = useState(false);
  const [singles, setSingles] = useState(0);
  const [transfer, setTransfer] = useState(false);
  const [cuisine, setCuisine] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const price = useMemo(
    () =>
      computePrice({
        priceEur: tour.priceEur,
        singleSupplementEur: tour.singleSupplementEur,
        durationDays: tour.durationDays,
        travelers,
        mandarinGuide: guide,
        singleRooms: singles,
        airportTransfer: transfer,
        chineseCuisine: cuisine,
      }),
    [tour, travelers, guide, singles, transfer, cuisine],
  );

  const eur = (n: number) => formatEur(n, locale);

  const setTravelerCount = (n: number) => {
    const next = Math.min(MAX_TRAVELERS, Math.max(1, n));
    setTravelers(next);
    setSingles((s) => Math.min(s, next));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || date < minDate) {
      setError(t("errorDate", { days: MIN_LEAD_DAYS }));
      return;
    }
    setError(null);
    if (quote) {
      router.push(`/sur-mesure?${quoteQuery({ tour: tour.slug, date, travelers, guide, singles, transfer, cuisine })}`);
      return;
    }
    const params = new URLSearchParams({ tour: tour.slug, date, travelers: String(travelers) });
    if (guide) params.set("guide", "1");
    if (singles > 0) params.set("singles", String(singles));
    if (transfer) params.set("transfer", "1");
    if (cuisine) params.set("cuisine", "1");
    router.push(`/reservation?${params.toString()}`);
  };

  const options = [
    { key: "MANDARIN_GUIDE", checked: guide, set: setGuide, hint: o("MANDARIN_GUIDE_hint", { price: eur(OPTION_PRICES.MANDARIN_GUIDE) }) },
    { key: "AIRPORT_TRANSFER", checked: transfer, set: setTransfer, hint: o("AIRPORT_TRANSFER_hint", { price: eur(OPTION_PRICES.AIRPORT_TRANSFER) }) },
    { key: "CHINESE_CUISINE", checked: cuisine, set: setCuisine, hint: o("CHINESE_CUISINE_hint", { price: eur(OPTION_PRICES.CHINESE_CUISINE) }) },
  ] as const;

  return (
    <form onSubmit={submit} noValidate className="border border-rule bg-surface p-6 md:p-8" aria-labelledby="booking-title">
      <div className="tour-booking-price">
        <p className="caption">
          {c("from")} · {c("perPerson")}
        </p>
        <p className="mt-1 font-serif text-5xl leading-none text-earth" data-testid="booking-from-price">
          {eur(tour.priceEur)}
        </p>
        <p className="mt-1.5 text-xs text-muted">{c("indicative", { amount: formatCny(tour.priceEur, locale) })}</p>
      </div>
      <h2 id="booking-title" className="mt-5 font-serif text-3xl text-ink">
        {quote ? t("quoteTitle") : t("title")}
      </h2>

      <div className="mt-6">
        <label htmlFor="bw-date" className="field-label flex items-center gap-2">
          <CalendarDays size={14} strokeWidth={1.25} aria-hidden />
          {t("date")}
        </label>
        <input
          id="bw-date"
          type="date"
          className="field"
          min={minDate}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby="bw-date-hint"
          required
        />
        <p id="bw-date-hint" className={error ? "field-error" : "mt-1.5 text-xs text-muted"} role={error ? "alert" : undefined}>
          {error ?? t("dateHint", { days: MIN_LEAD_DAYS })}
        </p>
      </div>

      <div className="mt-6">
        <span className="field-label" id="bw-travelers-label">
          {t("travelers")}
        </span>
        <div className="tour-stepper flex items-center border border-rule bg-sand/40" role="group" aria-labelledby="bw-travelers-label">
          <button
            type="button"
            className="flex h-12 w-12 items-center justify-center disabled:opacity-30"
            onClick={() => setTravelerCount(travelers - 1)}
            disabled={travelers <= 1}
            aria-label={t("decrease")}
          >
            <Minus size={16} strokeWidth={1.25} />
          </button>
          <output className="flex-1 text-center font-serif text-2xl" aria-live="polite">
            {travelers}
          </output>
          <button
            type="button"
            className="flex h-12 w-12 items-center justify-center disabled:opacity-30"
            onClick={() => setTravelerCount(travelers + 1)}
            disabled={travelers >= MAX_TRAVELERS}
            aria-label={t("increase")}
          >
            <Plus size={16} strokeWidth={1.25} />
          </button>
        </div>
      </div>

      <fieldset className="mt-6">
        <legend className="field-label">{t("options")}</legend>
        <div className="divide-y divide-rule border-y border-rule">
          {options.map((opt) => (
            <label key={opt.key} className="flex cursor-pointer gap-3 py-3.5">
              <input type="checkbox" className="check mt-1" checked={opt.checked} onChange={(e) => opt.set(e.target.checked)} />
              <span>
                <span className="block text-sm">{o(opt.key)}</span>
                <span className="block text-xs text-muted">{opt.hint}</span>
              </span>
            </label>
          ))}
          <div className="py-3.5">
            <label htmlFor="bw-singles" className="block text-sm">
              {t("singleRooms")}
            </label>
            <span className="block text-xs text-muted">{o("SINGLE_ROOM_hint", { price: eur(tour.singleSupplementEur) })}</span>
            <select
              id="bw-singles"
              className="field mt-2 min-h-10 py-1.5"
              value={singles}
              onChange={(e) => setSingles(Number(e.target.value))}
            >
              {Array.from({ length: travelers + 1 }, (_, n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </div>
      </fieldset>

      <dl className="mt-6 space-y-2 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">
            {o("base")} · {eur(tour.priceEur)} × {travelers}
          </dt>
          <dd>{eur(price.baseEur)}</dd>
        </div>
        {price.lines.map((l) => (
          <div key={l.code} className="flex justify-between gap-4">
            <dt className="text-muted">{o(l.code)}</dt>
            <dd>{eur(l.totalEur)}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 flex items-end justify-between border-t border-ink pt-5" aria-live="polite">
        <span className="caption">{t("total")}</span>
        <span className="text-right">
          <span className="block font-serif text-4xl leading-none">{eur(price.totalEur)}</span>
          <span className="mt-1 block text-xs text-muted">{c("indicative", { amount: formatCny(price.totalEur, locale) })}</span>
        </span>
      </div>

      <button type="submit" className="btn btn-primary mt-6 w-full">
        {quote ? t("quoteContinue") : t("continue")}
        <ArrowRight size={16} strokeWidth={1.25} aria-hidden />
      </button>
      <p className="mt-3 text-center text-xs text-muted">{quote ? t("quoteNote") : t("noCharge")}</p>
    </form>
  );
}
