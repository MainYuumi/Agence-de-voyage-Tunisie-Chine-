import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight, KeyRound, Languages, MapPin } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ArchCard } from "@/components/sbs/ArchPhoto";
import { Decor, JasmineAccent, JasmineSpray, MachmoumDivider } from "@/components/sbs/JasminePhotos";
import { DoorIntro, INTRO_BOOT_SCRIPT } from "@/components/sbs/DoorIntro";
import { ExperienceStrip } from "@/components/sbs/ExperienceStrip";
import { HeroLayers } from "@/components/sbs/HeroLayers";
import { CornerSprig } from "@/components/sbs/Sprigs";
import { ThreeTunisias } from "@/components/sbs/ThreeTunisias";
import { TileBand } from "@/components/sbs/TileBand";
import { Photo } from "@/components/ui/Photo";
import { Price } from "@/components/ui/Price";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FakeQr } from "@/components/ui/FakeQr";
import { formatCny, formatEur, pad2 } from "@/lib/format";
import { PHOTOS, creditLine, photoSrc, pickUnused, resolvePhoto, type PhotoKey } from "@/lib/images";
import { pick, tr } from "@/lib/localized";
import { buildMetadata } from "@/lib/site";
import { getExperiences, getFeaturedTours, getTestimonials } from "@/lib/queries";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    ...buildMetadata({ locale, path: "/", title: t("home"), description: t("description"), image: PHOTOS.sidiBouSaid.src }),
    title: { absolute: `${t("siteName")} · ${t("siteNameAlt")} — ${t("home")}` },
  };
}

/** Photo mosaic under the hero: one large image, four smaller ones. */
const MOSAIC = [
  { key: "sbsTerraces", cell: "col-span-2 aspect-[4/3] lg:col-span-2 lg:row-span-2 lg:aspect-auto", sizes: "(min-width: 1024px) 50vw, 100vw" },
  { key: "elKefView", cell: "aspect-[3/4] lg:aspect-auto", sizes: "(min-width: 1024px) 25vw, 50vw" },
  { key: "kerkennahFisherman", cell: "aspect-[3/4] lg:aspect-auto", sizes: "(min-width: 1024px) 25vw, 50vw" },
  { key: "medenineGranaries", cell: "aspect-[3/4] lg:aspect-auto", sizes: "(min-width: 1024px) 25vw, 50vw" },
  { key: "medenineKsar", cell: "aspect-[3/4] lg:aspect-auto", sizes: "(min-width: 1024px) 25vw, 50vw" },
] as const;

/** The three Tunisias, in panel order, with the photo shown in each arch. */
const THREE = [
  { region: "NORD", key: "nord", photo: "ainDrahamTown" },
  { region: "SAHEL", key: "sahel", photo: "mahdiaBeach" },
  { region: "SUD", key: "sud", photo: "douzDunes" },
] as const;

/** Fixed photos of the home page (each one used once on the page). */
const MANIFESTO_PHOTO: PhotoKey = "tozeurScarves";
const HIDDEN_PHOTO: PhotoKey = "guermessa";

const PLEDGE_ICONS = [KeyRound, Languages, MapPin] as const;

/** Splits a title at its first comma so the second half can be set in blue. */
function splitTitle(title: string): [string, string] {
  const m = title.match(/^(.+?[,，])\s*(.+)$/);
  return m ? [m[1], m[2]] : [title, ""];
}

/**
 * A single jasmine flower set on the end of the title, like one dropped from
 * the garland. It stays glued to the last word so it never wraps alone.
 */
function WithAccent({ text }: { text: string }) {
  const cut = text.lastIndexOf(" ");
  const [head, tail] = cut === -1 ? ["", text] : [text.slice(0, cut + 1), text.slice(cut + 1)];
  return (
    <>
      {head}
      <span className="whitespace-nowrap">
        {tail}
        <JasmineAccent loading="eager" className="-mt-[0.18em] ml-[0.06em] w-[0.5em] rotate-[18deg]" />
      </span>
    </>
  );
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  const [t, c, regions, tours, experiences, testimonials] = await Promise.all([
    getTranslations({ locale, namespace: "home" }),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "regions" }),
    getFeaturedTours(),
    getExperiences(),
    getTestimonials(),
  ]);
  const meta = await getTranslations({ locale, namespace: "meta" });
  // No photo twice on the page: the featured cards fall back on their gallery when
  // their cover already appears elsewhere (region panels, mosaic, experiences...).
  const used = new Set<string>(
    [
      PHOTOS.sidiBouSaid.src,
      ...THREE.map(({ photo }) => PHOTOS[photo].src),
      ...MOSAIC.map(({ key }) => PHOTOS[key].src),
      PHOTOS[MANIFESTO_PHOTO].src,
      PHOTOS[HIDDEN_PHOTO].src,
      PHOTOS.djerbaShore.src,
      ...experiences.map((e) => photoSrc(e.image)),
    ],
  );
  const featuredImages = tours.map((tour) => pickUnused([tour.heroImage, ...tour.images.map((im) => im.url)], used));
  const hero = PHOTOS.sidiBouSaid;
  const [titleA, titleB] = splitTitle(t("heroTitle"));

  return (
    <>
      {/* Decides before first paint whether the door intro plays (see DoorIntro). */}
      <script dangerouslySetInnerHTML={{ __html: INTRO_BOOT_SCRIPT }} />
      <DoorIntro
        labels={{
          enter: t("introEnter"),
          hint: t("introHint"),
          skip: t("introSkip"),
          brand: `${meta("siteName")} · ${meta("siteNameAlt")}`,
        }}
      />

      <HeroLayers photo={{ src: hero.src, alt: pick(hero.alt, locale) }} caption={`${pick(hero.place, locale)} · © ${creditLine(hero.credit)}`}>
        <p className="eyebrow">{t("heroEyebrow")}</p>
        <h1 className="display-xl hero-title mt-4">
          {titleB ? (
            <>
              {titleA}
              <br />
              <span className="text-blue">
                <WithAccent text={titleB} />
              </span>
            </>
          ) : (
            <WithAccent text={titleA} />
          )}
        </h1>
        <p className="lead mt-8 max-w-lg">{t("heroLead")}</p>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Link href="/circuits" className="btn btn-primary">
            {t("heroCta")}
            <ArrowRight size={16} strokeWidth={1.25} aria-hidden />
          </Link>
          <Link href="/sur-mesure" className="btn btn-outline">
            {t("heroCtaSecondary")}
          </Link>
          <span aria-hidden className="decor-shadow relative ml-2 hidden h-20 w-16 sm:block">
            <Decor name="machmoum-2" loading="eager" className="absolute left-1/2 top-1/2 w-full max-w-none -translate-x-1/2 -translate-y-1/2 rotate-[8deg]" />
          </span>
        </div>
      </HeroLayers>

      <TileBand className="mt-6 lg:mt-0" />

      {/* The three Tunisias, right under the hero: the North, the Sahel, the South. */}
      <section className="bg-scarf-peche py-20 md:py-28" aria-labelledby="three-title">
        <div className="container-x">
          <div className="grid gap-6 md:grid-cols-12 md:items-end">
            <SectionHeading eyebrow={t("threeEyebrow")} title={<span id="three-title">{t("threeTitle")}</span>} className="md:col-span-7" />
            <p className="lead reveal md:col-span-5">{t("threeLead")}</p>
          </div>
          <div className="mt-14 md:mt-20">
            <ThreeTunisias
              labels={{ season: t("threeSeason"), mapLabel: t("threeMapLabel") }}
              panels={THREE.map(({ region, key, photo }) => ({
                region,
                name: t(`${key}Name`),
                places: t(`${key}Places`),
                body: t(`${key}Body`),
                season: t(`${key}Season`),
                link: t(`${key}Link`),
                image: { src: PHOTOS[photo].src, alt: pick(PHOTOS[photo].alt, locale) },
              }))}
            />
          </div>
        </div>
      </section>

      {/* Three commitments, straight under the hero. */}
      <section className="bg-scarf-jaune" aria-labelledby="pledges-title">
        <div className="container-x py-14 md:py-20">
          <h2 id="pledges-title" className="eyebrow">
            {t("pledgesLabel")}
          </h2>
          <ul className="mt-8 grid gap-10 md:grid-cols-3 md:gap-0">
            {[1, 2, 3].map((n, i) => {
              const Icon = PLEDGE_ICONS[i];
              return (
                <li key={n} className={`reveal flex gap-5 ${n > 1 ? "md:border-l md:border-blue/25 md:pl-8 lg:pl-10" : ""} ${n < 3 ? "md:pr-8 lg:pr-10" : ""}`}>
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-blue/40 bg-surface text-blue">
                    <Icon size={20} strokeWidth={1.25} aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-serif text-2xl leading-tight">{t(`pledge${n}Title` as "pledge1Title")}</h3>
                    <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{t(`pledge${n}Body` as "pledge1Body")}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Picture mosaic: a first glance at the country, before the words. */}
      <section className="bg-scarf-jaune-peche pb-20 md:pb-28" aria-labelledby="mosaic-title">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading eyebrow={t("mosaicEyebrow")} title={<span id="mosaic-title">{t("mosaicTitle")}</span>} size="md" />
            <Link href="/experiences" className="link-line reveal text-sm font-semibold tracking-wide text-blue">
              {t("mosaicLink")}
            </Link>
          </div>
          <ul className="mt-10 grid grid-cols-2 gap-3 md:gap-4 lg:h-[min(76vh,760px)] lg:grid-cols-4 lg:grid-rows-2">
            {MOSAIC.map(({ key, cell, sizes }) => {
              const photo = PHOTOS[key];
              return (
                <li key={key} className={`img-zoom reveal relative overflow-hidden bg-rule/40 ${cell}`}>
                  <Image src={photo.src} alt={pick(photo.alt, locale)} fill sizes={sizes} className="object-cover" />
                  <span className="caption absolute bottom-3 left-3 bg-chaux/90 px-2.5 py-1 text-ink">{pick(photo.place, locale)}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Manifesto: a quiet lane between two doors. */}
      <section className="relative">
        <CornerSprig corner="tr" />
        <div className="container-x relative grid gap-12 py-24 md:grid-cols-12 md:py-36">
          <div className="md:col-span-7">
            <p className="eyebrow reveal flex gap-4">
              <span className="index-num">01</span>
              {t("manifestoEyebrow")}
            </p>
            <h2 className="display-lg reveal mt-6">{t("manifestoTitle")}</h2>
            <div className="reveal mt-12 grid gap-8 text-[1.05rem] leading-relaxed text-muted md:grid-cols-2 md:gap-12">
              <p>{t("manifestoBody1")}</p>
              <p>{t("manifestoBody2")}</p>
            </div>
            <Link href="/a-propos" className="link-line reveal mt-10 inline-block text-sm font-semibold tracking-wide text-blue">
              {t("manifestoLink")}
            </Link>
          </div>
          <div className="reveal md:col-span-4 md:col-start-9">
            <div className="img-zoom relative aspect-[3/4] overflow-hidden rounded-t-full bg-sky">
              <Image
                src={PHOTOS[MANIFESTO_PHOTO].src}
                alt={pick(PHOTOS[MANIFESTO_PHOTO].alt, locale)}
                fill
                sizes="(min-width: 768px) 30vw, 100vw"
                className="object-cover"
              />
            </div>
            <p className="caption mt-3">
              {pick(PHOTOS[MANIFESTO_PHOTO].place, locale)} · © {creditLine(PHOTOS[MANIFESTO_PHOTO].credit)}
            </p>
          </div>
        </div>
      </section>

      <MachmoumDivider className="pb-4" />

      {/* Featured circuits: each place seen through an arch of Sidi Bou Saïd. */}
      <section className="bg-scarf-peche-jaune pb-24 pt-20 md:pb-36 md:pt-28" aria-labelledby="featured-title">
        <div className="container-x flex flex-wrap items-end justify-between gap-6">
          <SectionHeading index="02" eyebrow={t("featuredEyebrow")} title={<span id="featured-title">{t("featuredTitle")}</span>} />
          <Link href="/circuits" className="link-line reveal text-sm font-semibold tracking-wide text-blue">
            {t("featuredLink")}
          </Link>
        </div>
        <ol className="container-x mt-16 grid items-start gap-16 sm:grid-cols-2 md:mt-20 lg:grid-cols-3 lg:gap-10">
          {tours.map((tour, i) => {
            const ref = featuredImages[i];
            const photo = resolvePhoto(ref);
            return (
              <li key={tour.id} className="reveal mx-auto w-full max-w-[22rem] sm:max-w-none">
                <ArchCard
                  href={`/circuits/${tour.slug}`}
                  hoverLabel={c("discoverTour")}
                  image={{ src: photoSrc(ref), alt: photo ? pick(photo.alt, locale) : tr(tour, "title", locale) }}
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="index-num">{pad2(i + 1)}</span>
                    <span className="caption">
                      {regions(tour.region)} · {c("days", { count: tour.durationDays })}
                    </span>
                  </div>
                  <h3 className="mt-3 font-serif text-3xl leading-tight transition-colors group-hover:text-blue md:text-4xl">{tr(tour, "title", locale)}</h3>
                  <p className="mt-3 text-muted">{tr(tour, "subtitle", locale)}</p>
                  <div className="mt-6 border-t border-rule pt-5">
                    <Price amount={tour.priceEur} locale={locale} />
                  </div>
                </ArchCard>
              </li>
            );
          })}
        </ol>
      </section>

      <TileBand />

      {/* The Tunisia no one shows: one wide image, then three lanes. */}
      <section className="pt-24 md:pt-36" aria-labelledby="hidden-title">
        <div className="container-x grid gap-10 md:grid-cols-12">
          <SectionHeading index="03" eyebrow={t("hiddenEyebrow")} title={<span id="hidden-title">{t("hiddenTitle")}</span>} className="md:col-span-7" />
          <p className="lead reveal md:col-span-5 md:self-end">{t("hiddenBody")}</p>
        </div>
        <figure className="img-zoom reveal relative mt-14 h-[62vh] min-h-[360px] overflow-hidden md:mt-20 md:h-[78vh]">
          <Image src={PHOTOS[HIDDEN_PHOTO].src} alt={pick(PHOTOS[HIDDEN_PHOTO].alt, locale)} fill sizes="100vw" className="object-cover" />
          <figcaption className="caption absolute bottom-4 left-5 bg-chaux/90 px-3 py-1.5 text-ink md:left-10">
            {pick(PHOTOS[HIDDEN_PHOTO].place, locale)} · © {creditLine(PHOTOS[HIDDEN_PHOTO].credit)}
          </figcaption>
        </figure>
        <div className="container-x">
          <ol className="grid border-b border-rule md:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <li key={n} className={`reveal border-t border-rule py-10 md:py-14 ${n > 1 ? "md:border-l md:pl-10" : ""} ${n < 3 ? "md:pr-10" : ""}`}>
                <p className="index-num">{pad2(n)}</p>
                <h3 className="mt-4 font-serif text-3xl">{t(`hidden${n}Title` as "hidden1Title")}</h3>
                <p className="mt-4 text-muted">{t(`hidden${n}Body` as "hidden1Body")}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Experiences: a lane you walk sideways. */}
      {experiences.length > 0 ? (
        <section id="experiences" className="pt-24 md:pt-36" aria-labelledby="experiences-title">
          <div className="container-x flex flex-wrap items-end justify-between gap-6">
            <SectionHeading index="04" eyebrow={t("experiencesEyebrow")} title={<span id="experiences-title">{t("experiencesTitle")}</span>} />
            <Link href="/experiences" className="link-line reveal text-sm font-semibold tracking-wide text-blue">
              {t("experiencesLink")}
            </Link>
          </div>
          <div className="mt-6">
            <ExperienceStrip
              label={t("experiencesRegion")}
              items={experiences.map((e) => {
                const p = resolvePhoto(e.image);
                return {
                  slug: e.slug,
                  title: tr(e, "title", locale),
                  place: tr(e, "place", locale),
                  meta: c("hours", { count: e.durationHours }),
                  price: `${formatEur(e.priceEur, locale)} · ${c("indicative", { amount: formatCny(e.priceEur, locale) })}`,
                  image: { src: photoSrc(e.image), alt: p ? pick(p.alt, locale) : tr(e, "title", locale) },
                };
              })}
            />
          </div>
        </section>
      ) : null}

      {/* Testimonials: the patio. */}
      {testimonials.length > 0 ? (
        <section className="mt-24 md:mt-36" aria-labelledby="testimonials-title">
          <TileBand />
          <div className="bg-scarf-jaune relative py-20 md:py-28">
            <CornerSprig corner="bl" variant="b" />
            <div className="container-x relative">
              <SectionHeading index="05" eyebrow={t("testimonialsEyebrow")} title={<span id="testimonials-title">{t("testimonialsTitle")}</span>} size="md" />
              <div className="mt-14 grid gap-14 md:grid-cols-12">
                {testimonials.map((q, i) => (
                  <figure key={q.id} className={`reveal ${i === 0 ? "md:col-span-7" : "md:col-span-5"} ${i === 2 ? "md:col-start-8" : ""} border-t-2 border-blue pt-8`}>
                    <blockquote className={`font-serif text-blue-deep ${i === 0 ? "text-3xl md:text-[2.6rem]" : "text-2xl"} leading-snug`}>“{tr(q, "quote", locale)}”</blockquote>
                    <figcaption className="mt-6 text-sm text-muted">
                      <span className="text-ink">{q.name}</span>, {tr(q, "city", locale)}
                      {q.tour ? (
                        <>
                          {" · "}
                          <Link href={`/circuits/${q.tour.slug}`} className="link-quiet">
                            {tr(q.tour, "title", locale)}
                          </Link>
                        </>
                      ) : null}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </div>
          <TileBand />
        </section>
      ) : null}

      {/* Bespoke: the blue door at the end of the lane. */}
      <section className="container-x mt-24 md:mt-36" aria-labelledby="bespoke-title">
        <div className="relative grid overflow-hidden bg-blue-deep text-chaux md:grid-cols-12">
          <div className="relative min-h-[340px] md:col-span-5">
            <Photo src="djerbaShore" locale={locale} sizes="(min-width: 768px) 40vw, 100vw" showCredit={false} className="absolute inset-0" />
          </div>
          <div className="relative flex flex-col justify-between gap-12 p-8 md:col-span-7 md:p-14 lg:p-20">
            <JasmineSpray variant="b" flip className="absolute -right-10 -top-12 w-56 md:w-64" />
            <div className="reveal relative">
              <p className="eyebrow text-sky">{t("bespokeEyebrow")}</p>
              <h2 id="bespoke-title" className="display-md mt-5 max-w-xl">
                {t("bespokeTitle")}
              </h2>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-chaux/85">{t("bespokeBody")}</p>
              <Link href="/sur-mesure" className="btn mt-10 border-chaux bg-chaux text-blue-deep hover:bg-sky hover:border-sky">
                {t("bespokeCta")}
                <ArrowRight size={16} strokeWidth={1.25} aria-hidden />
              </Link>
            </div>
            <div className="relative flex items-center gap-5 border-t border-chaux/25 pt-8">
              <FakeQr seed="home-wechat" label={t("contactWechat")} size={80} />
              <div>
                <p className="text-sm">{t("contactWechat")}</p>
                <p className="mt-1 text-xs text-chaux/75">WeChat ID · JasminSecretTN</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
