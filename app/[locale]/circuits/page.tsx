import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { TourCatalogue, type CatalogueField, type CatalogueTour } from "@/components/tours/TourCatalogue";
import { Photo } from "@/components/ui/Photo";
import { Price } from "@/components/ui/Price";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { REGIONS, SEASONS, THEMES } from "@/lib/constants";
import { tr } from "@/lib/localized";
import { PHOTOS } from "@/lib/images";
import { getCatalogueTours } from "@/lib/queries";
import { buildMetadata } from "@/lib/site";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "tours" });
  return buildMetadata({ locale, path: "/circuits", title: t("metaTitle"), description: t("metaDescription"), image: PHOTOS.chottJerid.src });
}

export default async function ToursPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, c, regions, themes, seasons, all] = await Promise.all([
    getTranslations({ locale, namespace: "tours" }),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "regions" }),
    getTranslations({ locale, namespace: "themes" }),
    getTranslations({ locale, namespace: "seasons" }),
    getCatalogueTours(),
  ]);

  const fields: CatalogueField[] = [
    {
      name: "region",
      label: c("region"),
      options: [{ value: "", label: t("allRegions") }, ...REGIONS.map((r) => ({ value: r, label: regions(r) }))],
    },
    {
      name: "season",
      label: c("season"),
      options: [{ value: "", label: t("allSeasons") }, ...SEASONS.map((se) => ({ value: se, label: seasons(se) }))],
    },
    {
      name: "duration",
      label: c("duration"),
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
      options: [{ value: "", label: t("allThemes") }, ...THEMES.map((th) => ({ value: th, label: themes(th) }))],
    },
    {
      name: "sort",
      label: t("sort"),
      options: [
        { value: "", label: t("sortFeatured") },
        { value: "price-asc", label: t("sortPriceAsc") },
        { value: "price-desc", label: t("sortPriceDesc") },
        { value: "duration", label: t("sortDuration") },
      ],
    },
  ];

  // Each row is built here, once; the browser only filters, sorts and numbers them (TourCatalogue).
  const tours: CatalogueTour[] = all.map((tour) => ({
    id: tour.id,
    slug: tour.slug,
    region: tour.region,
    theme: tour.theme,
    seasons: tour.seasons,
    durationDays: tour.durationDays,
    priceEur: tour.priceEur,
    featured: tour.featured,
    sortOrder: tour.sortOrder,
    media: (
      <Link key="media" href={`/circuits/${tour.slug}`} className="block" tabIndex={-1} aria-hidden>
        <Photo src={tour.heroImage} locale={locale} ratio="3/2" sizes="(min-width: 768px) 55vw, 100vw" />
      </Link>
    ),
    caption: (
      <span key="caption" className="caption">
        {regions(tour.region)} · {c("days", { count: tour.durationDays })}
      </span>
    ),
    main: (
      <div key="main">
        <h2 className="mt-6 font-serif text-4xl leading-[1.05] md:text-5xl">
          <Link href={`/circuits/${tour.slug}`} className="transition-colors hover:text-earth-deep">
            {tr(tour, "title", locale)}
          </Link>
        </h2>
        <p className="mt-5 text-muted">{tr(tour, "subtitle", locale)}</p>
      </div>
    ),
    foot: (
      <div key="foot" className="mt-auto flex flex-wrap items-end justify-between gap-6 pt-10">
        <Price amount={tour.priceEur} locale={locale} />
        <Link href={`/circuits/${tour.slug}`} className="btn btn-outline btn-sm">
          {c("viewTour")}
          <ArrowRight size={14} strokeWidth={1.25} aria-hidden />
        </Link>
      </div>
    ),
  }));

  return (
    <>
      <section className="container-x pb-14 pt-16 md:pb-20 md:pt-24">
        <div className="grid gap-10 md:grid-cols-12">
          <SectionHeading as="h1" size="xl" eyebrow={t("eyebrow")} title={t("title")} className="md:col-span-8" />
          <p className="lead reveal md:col-span-4 md:self-end">{t("lead")}</p>
        </div>
      </section>

      <TourCatalogue
        tours={tours}
        fields={fields}
        labels={{ apply: t("apply"), reset: t("reset"), filters: t("filters") }}
        note={c("indicativeNote")}
        empty={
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
        }
      />
    </>
  );
}
