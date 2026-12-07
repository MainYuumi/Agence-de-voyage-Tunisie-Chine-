"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { filterTours, parseTourFilters, type TourFacts, type TourFilterValues } from "@/lib/tour-filters";
import { TourFilters } from "./TourFilters";

type Option = { value: string; label: string };
export type CatalogueField = { name: Exclude<keyof TourFilterValues, "slugs" | "place">; label: string; options: Option[] };

/** A tour of the catalogue: its facts for filtering, and the parts of its row built on the server. */
export type CatalogueTour = TourFacts & {
  id: string;
  /** Cover photo and link. */
  media: ReactNode;
  /** Region and duration, above the title. */
  caption: ReactNode;
  /** Title and subtitle. */
  main: ReactNode;
  /** Price and "view" button. */
  foot: ReactNode;
};

const pad2 = (n: number) => String(n).padStart(2, "0");
const paramsOf = () => new URLSearchParams(window.location.search);

/**
 * The catalogue page is built once and cached for everyone, with every tour in it. Filters and sort
 * are applied here, in the browser, on that list; the URL keeps them (shareable, back button).
 */
export function TourCatalogue({
  tours,
  fields,
  labels,
  empty,
  note,
}: {
  tours: CatalogueTour[];
  fields: CatalogueField[];
  labels: { apply: string; reset: string; filters: string };
  empty: ReactNode;
  note: string;
}) {
  const t = useTranslations("tours");
  const [filters, setFilters] = useState<TourFilterValues>({});

  // A link with a query string (?region=SUD) or the back button: read the filters from the address.
  useEffect(() => {
    const read = () => setFilters(parseTourFilters(paramsOf()));
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);

  const change = (next: Record<string, string>) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) if (v) params.set(k, v);
    // The place chosen from the photo search stays until the visitor leaves it with the link below.
    for (const k of ["circuits", "lieu"]) {
      const kept = paramsOf().get(k);
      if (kept) params.set(k, kept);
    }
    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `${window.location.pathname}?${qs}` : window.location.pathname);
    setFilters(parseTourFilters(params));
  };

  const shown = filterTours(tours, filters);

  return (
    <>
      <section className="border-y border-rule bg-surface py-8" aria-label={t("filters")}>
        <div className="container-x">
          <TourFilters
            fields={fields.map((f) => ({ ...f, value: filters[f.name] ?? "" }))}
            labels={labels}
            onChange={change}
          />
        </div>
      </section>

      <section className="container-x pt-10" aria-live="polite">
        {filters.slugs ? (
          <p data-testid="place-banner" className="mb-4 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="font-serif text-2xl">{filters.place ? t("placeBanner", { place: filters.place }) : t("placeBannerNoName")}</span>
            <a href={window.location.pathname} className="link-line text-sm">
              {t("placeBannerAll")}
            </a>
          </p>
        ) : null}
        <p className="caption">{t("results", { count: shown.length })}</p>

        {shown.length === 0 ? (
          empty
        ) : (
          <ol className="mt-8">
            {shown.map((tour, i) => {
              const flip = i % 2 === 1;
              return (
                <li key={tour.id} className="grid gap-8 border-t border-rule py-12 md:grid-cols-12 md:gap-10 md:py-16">
                  <div className={`img-zoom reveal md:col-span-7 ${flip ? "md:order-2 md:col-start-6" : ""}`}>
                    {tour.media}
                  </div>
                  <div className={`reveal flex flex-col md:col-span-5 ${flip ? "md:order-1 md:col-start-1" : ""}`}>
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="index-num">{pad2(i + 1)}</span>
                      {tour.caption}
                    </div>
                    {tour.main}
                    {tour.foot}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
        <p className="mt-6 text-xs text-muted">{note}</p>
      </section>
    </>
  );
}
