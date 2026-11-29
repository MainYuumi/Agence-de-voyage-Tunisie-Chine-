import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { Link } from "@/i18n/navigation";
import { TourFilters } from "@/components/tours/TourFilters";
import { Photo } from "@/components/ui/Photo";
import { Price } from "@/components/ui/Price";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { REGIONS, THEMES } from "@/lib/constants";
import { pad2 } from "@/lib/format";
import { tr } from "@/lib/localized";
import { PHOTOS } from "@/lib/images";
import { getTours } from "@/lib/queries";
import { buildMetadata } from "@/lib/site";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const filtersSchema = z.object({
  region: z.enum(REGIONS).optional().catch(undefined),
  theme: z.enum(THEMES).optional().catch(undefined),
  duration: z.enum(["short", "medium", "long"]).optional().catch(undefined),
  budget: z.enum(["low", "mid", "high"]).optional().catch(undefined),
  sort: z.enum(["featured", "price-asc", "price-desc", "duration"]).optional().catch(undefined),
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "tours" });
  return buildMetadata({ locale, path: "/circuits", title: t("metaTitle"), description: t("metaDescription"), image: PHOTOS.chottJerid.src });
}

export default async function ToursPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const raw = await searchParams;
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
  const filters = filtersSchema.parse({
    region: first(raw.region),
    theme: first(raw.theme),
    duration: first(raw.duration),
    budget: first(raw.budget),
    sort: first(raw.sort),
  });

  const [t, c, regions, themes, tours] = await Promise.all([
    getTranslations({ locale, namespace: "tours" }),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "regions" }),
    getTranslations({ locale, namespace: "themes" }),
    getTours(filters),
  ]);

  const fields = [
    {
      name: "region",
      label: c("region"),
      value: filters.region ?? "",
      options: [{ value: "", label: t("allRegions") }, ...REGIONS.map((r) => ({ value: r, label: regions(r) }))],
    },
    {
      name: "duration",
      label: c("duration"),
      value: filters.duration ?? "",
      options: [
        { value: "", label: t("anyDuration") },
        { value: "short", label: t("durationShort") },
        { value: "medium", label: t("durationMedium") },
        { value: "long", label: t("durationLong") },
      ],
    },
    {
      name: "budget",
      label: c("from"),
      value: filters.budget ?? "",
      options: [
        { value: "", label: t("anyBudget") },
        { value: "low", label: t("budgetLow") },
        { value: "mid", label: t("budgetMid") },
        { value: "high", label: t("budgetHigh") },
      ],
    },
    {
      name: "theme",
      label: c("theme"),
      value: filters.theme ?? "",
      options: [{ value: "", label: t("allThemes") }, ...THEMES.map((th) => ({ value: th, label: themes(th) }))],
    },
    {
      name: "sort",
      label: t("sort"),
      value: filters.sort ?? "",
      options: [
        { value: "", label: t("sortFeatured") },
        { value: "price-asc", label: t("sortPriceAsc") },
        { value: "price-desc", label: t("sortPriceDesc") },
        { value: "duration", label: t("sortDuration") },
      ],
    },
  ];

  return (
    <>
      <section className="container-x pb-14 pt-16 md:pb-20 md:pt-24">
        <div className="grid gap-10 md:grid-cols-12">
          <SectionHeading as="h1" size="xl" eyebrow={t("eyebrow")} title={t("title")} className="md:col-span-8" />
          <p className="lead reveal md:col-span-4 md:self-end">{t("lead")}</p>
        </div>
      </section>

      <section className="border-y border-rule bg-surface py-8" aria-label={t("filters")}>
        <div className="container-x">
          <TourFilters fields={fields} labels={{ apply: t("apply"), reset: t("reset"), filters: t("filters") }} />
        </div>
      </section>

      <section className="container-x pt-10" aria-live="polite">
        <p className="caption">{t("results", { count: tours.length })}</p>

        {tours.length === 0 ? (
          <div className="grid gap-10 py-20 md:grid-cols-12 md:py-28">
            <div className="md:col-span-6">
              <p className="index-num">00</p>
              <h2 className="display-md mt-4">{t("emptyTitle")}</h2>
              <p className="lead mt-6">{t("emptyBody")}</p>
              <div className="mt-10 flex flex-wrap gap-4">
                <Link href="/sur-mesure" className="btn btn-primary">
                  {t("emptyCta")}
                </Link>
                <Link href="/circuits" className="btn btn-outline">
                  {t("reset")}
                </Link>
              </div>
            </div>
            <div className="md:col-span-5 md:col-start-8">
              <Photo src="carthageBaths" locale={locale} ratio="4/3" sizes="(min-width: 768px) 40vw, 100vw" />
            </div>
          </div>
        ) : (
          <ol className="mt-8">
            {tours.map((tour, i) => {
              const flip = i % 2 === 1;
              return (
                <li key={tour.id} className="grid gap-8 border-t border-rule py-12 md:grid-cols-12 md:gap-10 md:py-16">
                  <Link
                    href={`/circuits/${tour.slug}`}
                    className={`img-zoom reveal block md:col-span-7 ${flip ? "md:order-2 md:col-start-6" : ""}`}
                    tabIndex={-1}
                    aria-hidden
                  >
                    <Photo src={tour.heroImage} locale={locale} ratio={i === 0 ? "16/10" : "3/2"} sizes="(min-width: 768px) 55vw, 100vw" />
                  </Link>
                  <div className={`reveal flex flex-col md:col-span-5 ${flip ? "md:order-1 md:col-start-1" : ""}`}>
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="index-num">{pad2(i + 1)}</span>
                      <span className="caption">
                        {regions(tour.region)} · {c("days", { count: tour.durationDays })}
                      </span>
                    </div>
                    <h2 className="mt-6 font-serif text-4xl leading-[1.05] md:text-5xl">
                      <Link href={`/circuits/${tour.slug}`} className="transition-colors hover:text-earth-deep">
                        {tr(tour, "title", locale)}
                      </Link>
                    </h2>
                    <p className="mt-5 text-muted">{tr(tour, "subtitle", locale)}</p>
                    <div className="mt-auto flex flex-wrap items-end justify-between gap-6 pt-10">
                      <Price amount={tour.priceEur} locale={locale} />
                      <Link href={`/circuits/${tour.slug}`} className="btn btn-outline btn-sm">
                        {c("viewTour")}
                        <ArrowRight size={14} strokeWidth={1.25} aria-hidden />
                      </Link>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
        <p className="mt-6 text-xs text-muted">{c("indicativeNote")}</p>
      </section>
    </>
  );
}
