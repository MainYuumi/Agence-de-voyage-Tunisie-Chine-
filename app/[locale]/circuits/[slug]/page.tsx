import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowDown, Check, Minus } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { BookingWidget } from "@/components/tours/BookingWidget";
import { ProgrammeAccordion } from "@/components/tours/ProgrammeAccordion";
import { WishlistButton } from "@/components/tours/WishlistButton";
import { RouteMap } from "@/components/map/RouteMap";
import { Photo } from "@/components/ui/Photo";
import { Price } from "@/components/ui/Price";
import { MIN_LEAD_DAYS } from "@/lib/constants";
import { onlineBooking } from "@/lib/payments";
import { RichText } from "@/components/ui/RichText";
import { addDays, formatEur, pad2, splitLines, toDateInput, todayUtc } from "@/lib/format";
import { creditLine, photoSrc, pickUnused, resolvePhoto } from "@/lib/images";
import { getDayPhotos } from "@/lib/photo-usage";
import "./tour-detail.css";
import { pick, tr } from "@/lib/localized";
import { getOtherTours, getPublishedTourSlugs, getTourBySlug } from "@/lib/queries";
import { routing } from "@/i18n/routing";
import { SITE_URL, buildMetadata, localePath, jsonLdString } from "@/lib/site";

type Props = { params: Promise<{ locale: string; slug: string }> };

/** A day's photo, ready for the accordion: source, text in the page language, credit. */
function dayPhoto(ref: string, locale: string) {
  const p = resolvePhoto(ref);
  return p ? { src: p.src, alt: pick(p.alt, locale), credit: creditLine(p.credit), place: pick(p.place, locale) } : undefined;
}

/** The earliest bookable date moves with the calendar: rebuilt at least once an hour (and when the admin saves). */
export const revalidate = 3600;

/** Every published tour in every language is built ahead; a tour published later is built on its first visit. */
export async function generateStaticParams() {
  const slugs = await getPublishedTourSlugs();
  return routing.locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const tour = await getTourBySlug(slug);
  if (!tour) return {};
  return buildMetadata({
    locale,
    path: `/circuits/${tour.slug}`,
    title: tr(tour, "title", locale),
    description: tr(tour, "subtitle", locale),
    image: photoSrc(tour.heroImage),
  });
}

export default async function TourPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const tour = await getTourBySlug(slug);
  if (!tour) notFound();

  const [t, c, regions, themes, others, dayPhotos] = await Promise.all([
    getTranslations({ locale, namespace: "tour" }),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "regions" }),
    getTranslations({ locale, namespace: "themes" }),
    getOtherTours(tour),
    getDayPhotos(tour.slug),
  ]);

  const title = tr(tour, "title", locale);
  const heroPhoto = resolvePhoto(tour.heroImage);
  const heroAlt = heroPhoto ? pick(heroPhoto.alt, locale) : tour.heroAlt || title;
  const whyLove = splitLines(tr(tour, "whyLove", locale));
  // Recommended addresses of this journey: each one once, with the days it is used.
  const lodgings = [...new Map(tour.days.filter((d) => d.lodging && d.lodging.published).map((d) => [d.lodging!.id, d.lodging!])).values()].map((l) => ({
    ...l,
    nights: tour.days.filter((d) => d.lodgingId === l.id).map((d) => d.dayNumber),
  }));
  // The gallery skips the cover photo and the one used in the vertical card.
  const coverSrc = photoSrc(tour.heroImage);
  // The vertical card never repeats the cover photo.
  const notCover = tour.images.filter((img) => img.url !== coverSrc);
  const portrait = notCover.find((img) => img.height > img.width) ?? notCover[0];
  const gallery = tour.images.filter((img) => img.id !== portrait?.id && img.url !== coverSrc);
  // Photos already on this page: the other tours' cards pick one of their own that is not.
  const used = new Set([coverSrc, ...(portrait ? [portrait.url] : []), ...gallery.map((g) => g.url)]);
  const otherCards = others.map((o) => ({ tour: o, image: pickUnused([o.heroImage, ...o.images.map((im) => im.url)], used) }));
  const minDate = toDateInput(addDays(todayUtc(), MIN_LEAD_DAYS));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: title,
    description: tr(tour, "subtitle", locale),
    url: `${SITE_URL}${localePath(locale, `/circuits/${tour.slug}`)}`,
    image: photoSrc(tour.heroImage),
    itinerary: {
      "@type": "ItemList",
      itemListElement: tour.days.map((d) => ({
        "@type": "ListItem",
        position: d.dayNumber,
        item: { "@type": "Place", name: d.place, geo: { "@type": "GeoCoordinates", latitude: d.lat, longitude: d.lng } },
      })),
    },
    offers: { "@type": "Offer", price: tour.priceEur, priceCurrency: "EUR" },
    provider: { "@type": "TravelAgency", name: "Jasmin Secret" },
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />

      {/* Title block */}
      <header className="container-x pb-12 pt-12 md:pb-16 md:pt-20">
        <nav aria-label="breadcrumb" className="caption">
          <Link href="/circuits" className="link-quiet">
            {c("back")} · {regions(tour.region)}
          </Link>
        </nav>
        <div className="mt-8 grid gap-10 md:grid-cols-12">
          <div className="md:col-span-8">
            <h1 className="display-xl reveal">{title}</h1>
            <p className="lead reveal mt-8 max-w-2xl">{tr(tour, "subtitle", locale)}</p>
          </div>
          <dl className="reveal grid grid-cols-2 gap-6 self-end border-t border-rule pt-6 md:col-span-4">
            <div>
              <dt className="caption">{c("duration")}</dt>
              <dd className="mt-1 font-serif text-2xl">{c("days", { count: tour.durationDays })}</dd>
            </div>
            <div>
              <dt className="caption">{c("theme")}</dt>
              <dd className="mt-1 font-serif text-2xl">{themes(tour.theme)}</dd>
            </div>
            <div className="col-span-2 flex items-end justify-between gap-4">
              <Price amount={tour.priceEur} locale={locale} />
              <WishlistButton tourId={tour.id} />
            </div>
          </dl>
        </div>
      </header>

      <div className="container-x">
        <Photo
          src={tour.heroImage}
          alt={heroAlt}
          locale={locale}
          ratio="21/9"
          priority
          sizes="100vw"
          caption={heroPhoto ? pick(heroPhoto.place, locale) : undefined}
          className="reveal"
        />
      </div>

      <div className="container-x mt-20 grid gap-16 lg:grid-cols-12 lg:gap-10">
        <div className="space-y-24 lg:col-span-7 md:space-y-32">
          {/* Overview */}
          <section aria-labelledby="overview-title" className="tour-panel">
            <h2 className="tour-heading">
              <span className="index-num mr-4">01</span>
              <span id="overview-title">{t("overview")}</span>
            </h2>
            <div className="prose-editorial reveal mt-8 text-lg leading-relaxed">
              <RichText text={tr(tour, "description", locale)} />
            </div>
          </section>

          {/* Why travellers love it: vertical, shareable */}
          {whyLove.length > 0 && portrait ? (
            <section aria-labelledby="why-title" className="reveal">
              <div className="grid gap-8 border border-rule bg-surface p-5 sm:grid-cols-[minmax(0,15rem)_1fr] sm:p-8">
                <Photo
                  src={portrait.url}
                  alt={tr(portrait, "alt", locale)}
                  credit={portrait.credit}
                  locale={locale}
                  ratio="3/4"
                  sizes="(min-width: 640px) 240px, 100vw"
                  showCredit={false}
                />
                <div className="flex flex-col">
                  <p className="caption">{t("whyLoveNote")}</p>
                  <h2 id="why-title" className="mt-3 font-serif text-3xl md:text-4xl">
                    {t("whyLove")}
                  </h2>
                  <ol className="mt-6 space-y-4">
                    {whyLove.map((line, i) => (
                      <li key={i} className="grid grid-cols-[2rem_1fr] gap-3">
                        <span className="index-num">{pad2(i + 1)}</span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ol>
                  <p className="mt-auto break-words pt-6 text-xs text-muted [overflow-wrap:anywhere]">
                    #{title.replace(/\s+/g, "")} #Tunisia #JasminSecret
                  </p>
                </div>
              </div>
            </section>
          ) : null}

          {/* Programme */}
          <section aria-labelledby="programme-title" className="tour-panel">
            <h2 className="tour-heading">
              <span className="index-num mr-4">02</span>
              <span id="programme-title">{t("programme")}</span>
            </h2>
            <div className="mt-4">
              <ProgrammeAccordion
                days={tour.days.map((d) => ({
                  id: d.id,
                  dayNumber: d.dayNumber,
                  title: tr(d, "title", locale),
                  description: tr(d, "description", locale),
                  place: d.place,
                  photo: dayPhotos[d.id] ? dayPhoto(dayPhotos[d.id], locale) : undefined,
                }))}
              />
            </div>
          </section>

          {/* Map */}
          <section aria-labelledby="map-title" className="tour-panel">
            <h2 className="tour-heading">
              <span className="index-num mr-4">03</span>
              <span id="map-title">{t("map")}</span>
            </h2>
            <div className="mt-8">
              <RouteMap
                label={t("mapLabel")}
                stops={tour.days.map((d) => ({ lat: d.lat, lng: d.lng, label: d.place, index: pad2(d.dayNumber) }))}
              />
            </div>
            <ol className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink">
              {tour.days.map((d) => (
                <li key={d.id}>
                  <span className="index-num mr-2">{pad2(d.dayNumber)}</span>
                  {d.place}
                </li>
              ))}
            </ol>
          </section>

          {/* Gallery: offset, mixed sizes */}
          {gallery.length > 0 ? (
            <section aria-labelledby="gallery-title" className="tour-panel">
              <h2 className="tour-heading">
                <span className="index-num mr-4">04</span>
                <span id="gallery-title">{t("gallery")}</span>
              </h2>
              <div className="mt-8 grid grid-cols-6 gap-4 md:gap-6">
                {gallery.map((img, i) => {
                  const spans = ["col-span-6", "col-span-6 sm:col-span-3 sm:mt-16", "col-span-6 sm:col-span-3"];
                  return (
                    <Photo
                      key={img.id}
                      src={img.url}
                      alt={tr(img, "alt", locale)}
                      credit={img.credit}
                      locale={locale}
                      ratio={i === 0 ? "16/9" : "4/5"}
                      sizes={i === 0 ? "(min-width: 1024px) 58vw, 100vw" : "(min-width: 1024px) 29vw, 50vw"}
                      className={`reveal ${spans[i % spans.length]}`}
                    />
                  );
                })}
              </div>
            </section>
          ) : null}

          {/* Included / not included */}
          <section className="tour-panel grid gap-12 md:grid-cols-2" aria-label={`${t("included")} / ${t("excluded")}`}>
            <div>
              <h2 className="tour-heading tour-heading-sm">{t("included")}</h2>
              <ul className="mt-6 divide-y divide-rule border-y border-rule">
                {splitLines(tr(tour, "included", locale)).map((line, i) => (
                  <li key={i} className="flex gap-3 py-3 text-[0.95rem]">
                    <Check size={16} strokeWidth={1.25} className="mt-1 shrink-0 text-earth" aria-hidden />
                    {line}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="tour-heading tour-heading-sm">{t("excluded")}</h2>
              <ul className="mt-6 divide-y divide-rule border-y border-rule">
                {splitLines(tr(tour, "excluded", locale)).map((line, i) => (
                  <li key={i} className="flex gap-3 py-3 text-[0.95rem] text-ink">
                    <Minus size={16} strokeWidth={1.25} className="mt-1 shrink-0" aria-hidden />
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Accommodation */}
          <section aria-labelledby="stay-title" className="tour-panel">
            <h2 className="tour-heading">
              <span className="index-num mr-4">05</span>
              <span id="stay-title">{t("accommodations")}</span>
            </h2>
            <ul className="mt-8 border-t border-rule">
              {splitLines(tr(tour, "accommodations", locale)).map((line, i) => {
                const [place, ...rest] = line.split("·");
                return (
                  <li key={i} className="grid gap-1 border-b border-rule py-5 sm:grid-cols-[12rem_1fr] sm:gap-6">
                    <span className="font-serif text-xl">{place.trim()}</span>
                    <span className="text-ink/85">{rest.join("·").trim()}</span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-6 text-sm text-muted">{t("singleSupplement", { amount: formatEur(tour.singleSupplementEur, locale) })}</p>

            {lodgings.length > 0 ? (
              <div className="mt-14">
                <h3 className="tour-heading tour-heading-sm">{t("whereToSleep")}</h3>
                <ul className="mt-6 border-t border-rule">
                  {lodgings.map((l) => (
                    <li key={l.id} className="grid gap-2 border-b border-rule py-5 sm:grid-cols-[12rem_1fr] sm:gap-6">
                      <div>
                        <p className="font-serif text-xl">{l.name}</p>
                        <p className="caption mt-1">
                          {l.city} · {t(l.kind === "CHARM_HOTEL" ? "kindCharmHotel" : "kindGuesthouse")}
                        </p>
                      </div>
                      <div>
                        <p className="text-ink/85">{pick({ zh: l.descriptionZh, fr: l.descriptionFr, en: l.descriptionEn }, locale)}</p>
                        <p className="mt-2 text-sm">
                          {t("lodgingNights", { days: l.nights.join(", ") })}
                          {l.website ? (
                            <>
                              {" · "}
                              <a href={l.website} target="_blank" rel="noopener noreferrer" className="link-line">
                                {t("officialSite")}
                              </a>
                            </>
                          ) : null}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>
        </div>

        {/* Sticky booking form */}
        <aside id="reserver" className="scroll-mt-24 lg:col-span-4 lg:col-start-9">
          <div className="tour-booking lg:sticky lg:top-28">
            <BookingWidget
              tour={{ slug: tour.slug, priceEur: tour.priceEur, singleSupplementEur: tour.singleSupplementEur, durationDays: tour.durationDays }}
              minDate={minDate}
              quote={!onlineBooking()}
            />
            <p className="mt-4 text-xs leading-relaxed text-muted">{c("indicativeNote")}</p>
          </div>
        </aside>
      </div>

      {/* Small screens: the form sits low on the page, so a slim bar links to it. */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-blue-deep/30 bg-surface px-5 py-3 shadow-[0_-6px_18px_-10px_rgba(11,61,110,0.35)] lg:hidden">
        <p className="text-sm leading-tight">
          <span className="block text-xs text-muted">
            {c("from")} · {c("perPerson")}
          </span>
          <span className="font-serif text-2xl text-ink">{formatEur(tour.priceEur, locale)}</span>
        </p>
        <a href="#reserver" className="btn btn-primary btn-sm">
          {t("bookNow")}
          <ArrowDown size={14} strokeWidth={1.25} aria-hidden />
        </a>
      </div>
      <div aria-hidden className="h-16 lg:hidden" />

      {/* Other tours */}
      {others.length > 0 ? (
        <section className="container-x mt-32 border-t border-rule pt-16" aria-labelledby="others-title">
          <h2 id="others-title" className="display-md">
            {t("otherTours")}
          </h2>
          <div className="mt-12 grid gap-12 md:grid-cols-12">
            {otherCards.map(({ tour: o, image }, i) => (
              <Link
                key={o.id}
                href={`/circuits/${o.slug}`}
                className={`img-zoom group reveal block ${i === 0 ? "md:col-span-7" : "md:col-span-4 md:col-start-9 md:mt-24"}`}
              >
                <Photo src={image} locale={locale} ratio={i === 0 ? "3/2" : "4/5"} sizes="(min-width: 768px) 50vw, 100vw" showCredit={false} />
                <p className="caption mt-5">
                  {regions(o.region)} · {c("days", { count: o.durationDays })}
                </p>
                <p className="mt-2 font-serif text-3xl transition-colors group-hover:text-earth-deep">{tr(o, "title", locale)}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
