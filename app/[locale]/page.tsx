import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { HeroParallax } from "@/components/home/HeroParallax";
import { Photo } from "@/components/ui/Photo";
import { Price } from "@/components/ui/Price";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FakeQr } from "@/components/ui/FakeQr";
import { PHOTOS } from "@/lib/images";
import { tr, pick } from "@/lib/localized";
import { pad2 } from "@/lib/format";
import { buildMetadata } from "@/lib/site";
import { getFeaturedTours, getTestimonials } from "@/lib/queries";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    ...buildMetadata({ locale, path: "/", title: t("home"), description: t("description"), image: PHOTOS.douzDune.src }),
    title: { absolute: `${t("siteName")} · ${t("siteNameAlt")} — ${t("home")}` },
  };
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  const [t, c, regions, tours, testimonials] = await Promise.all([
    getTranslations({ locale, namespace: "home" }),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "regions" }),
    getFeaturedTours(),
    getTestimonials(),
  ]);
  const hero = PHOTOS.douzDune;

  return (
    <>
      {/* Hero: full-bleed photograph, text bottom-left. */}
      <section className="relative h-[calc(100svh-4rem)] min-h-[560px] overflow-hidden bg-ink md:h-[calc(100svh-5rem)]">
        <HeroParallax>
          <Image
            src={hero.src}
            alt={pick(hero.alt, locale)}
            fill
            priority
            sizes="100vw"
            className="object-cover object-[50%_40%]"
          />
        </HeroParallax>
        {/* Neutral scrim for legibility of the text over the photo. */}
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgba(28,26,23,0.72)_0%,rgba(28,26,23,0.25)_45%,rgba(28,26,23,0.1)_100%)]" />

        <div className="container-x relative flex h-full flex-col justify-end pb-14 md:pb-20">
          {/* On wide screens the text sits in the right half, leaving the figure in the photo clear. */}
          <div className="max-w-4xl text-surface lg:ml-auto lg:w-[48%] lg:max-w-none">

            <p className="eyebrow text-surface/80">{t("heroEyebrow")}</p>
            <h1 className="display-xl mt-6">{t("heroTitle")}</h1>
            <p className="mt-8 max-w-lg text-lg leading-relaxed text-surface/85">{t("heroLead")}</p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link href="/circuits" className="btn bg-surface text-ink hover:bg-sand">
                {t("heroCta")}
                <ArrowRight size={16} strokeWidth={1.25} aria-hidden />
              </Link>
              <Link href="/sur-mesure" className="btn btn-light">
                {t("heroCtaSecondary")}
              </Link>
            </div>
          </div>
          <p className="caption absolute bottom-5 left-5 hidden text-surface/70 md:left-10 md:block xl:left-16">
            {t("heroCaption")} · © {hero.credit} / Unsplash
          </p>
        </div>
      </section>

      {/* Manifesto */}
      <section className="container-x grid gap-10 py-24 md:grid-cols-12 md:py-36">
        <div className="md:col-span-3">
          <p className="eyebrow reveal flex gap-4">
            <span className="index-num">01</span>
            {t("manifestoEyebrow")}
          </p>
        </div>
        <div className="md:col-span-9 lg:col-span-8">
          <h2 className="display-lg reveal">{t("manifestoTitle")}</h2>
          <div className="reveal mt-12 grid gap-8 text-[1.05rem] leading-relaxed text-muted md:grid-cols-2 md:gap-12">
            <p>{t("manifestoBody1")}</p>
            <p>{t("manifestoBody2")}</p>
          </div>
          <Link href="/a-propos" className="link-line reveal mt-10 inline-block text-sm font-semibold tracking-wide">
            {t("manifestoLink")}
          </Link>
        </div>
      </section>

      {/* Featured tours: offset editorial grid, not identical cards. */}
      <section className="border-t border-rule pt-20 md:pt-28" aria-labelledby="featured-title">
        <div className="container-x flex flex-wrap items-end justify-between gap-6">
          <SectionHeading index="02" eyebrow={t("featuredEyebrow")} title={<span id="featured-title">{t("featuredTitle")}</span>} />
          <Link href="/circuits" className="link-line reveal text-sm font-semibold tracking-wide">
            {t("featuredLink")}
          </Link>
        </div>

        <div className="container-x mt-16 space-y-24 md:mt-24 md:space-y-36">
          {tours.map((tour, i) => {
            const layouts = [
              { img: "md:col-span-7", text: "md:col-span-4 md:col-start-9 md:self-end", ratio: "4/5" },
              { img: "md:col-span-6 md:col-start-6 md:order-2", text: "md:col-span-4 md:col-start-1 md:order-1 md:self-center", ratio: "5/4" },
              { img: "md:col-span-8 md:col-start-2", text: "md:col-span-3 md:col-start-10 md:self-start md:pt-24", ratio: "3/2" },
            ];
            const l = layouts[i % layouts.length];
            return (
              <article key={tour.id} className="grid gap-8 md:grid-cols-12 md:gap-6">
                <Link href={`/circuits/${tour.slug}`} className={`img-zoom reveal block ${l.img}`} tabIndex={-1} aria-hidden>
                  <Photo
                    src={tour.heroImage}
                    locale={locale}
                    ratio={l.ratio}
                    sizes="(min-width: 768px) 60vw, 100vw"
                    caption={regions(tour.region)}
                  />
                </Link>
                <div className={`reveal ${l.text}`}>
                  <p className="index-num">{pad2(i + 1)}</p>
                  <h3 className="mt-4 font-serif text-4xl leading-[1.05] md:text-5xl">
                    <Link href={`/circuits/${tour.slug}`} className="hover:text-earth-deep transition-colors">
                      {tr(tour, "title", locale)}
                    </Link>
                  </h3>
                  <p className="mt-5 text-muted">{tr(tour, "subtitle", locale)}</p>
                  <div className="mt-8 flex items-end justify-between gap-6 border-t border-rule pt-6">
                    <Price amount={tour.priceEur} locale={locale} />
                    <p className="caption">{c("days", { count: tour.durationDays })}</p>
                  </div>
                  <Link href={`/circuits/${tour.slug}`} className="link-line mt-8 inline-flex items-center gap-2 text-sm font-semibold">
                    {c("viewTour")}
                    <ArrowRight size={14} strokeWidth={1.25} aria-hidden />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* The Tunisia no one shows */}
      <section className="mt-28 bg-surface py-20 md:mt-40 md:py-32" aria-labelledby="hidden-title">
        <div className="container-x grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <SectionHeading
              index="03"
              eyebrow={t("hiddenEyebrow")}
              title={<span id="hidden-title">{t("hiddenTitle")}</span>}
              lead={t("hiddenBody")}
            />
          </div>
          <div className="reveal md:col-span-6 md:col-start-7 md:-mt-6">
            <Photo src="chottJerid" locale={locale} ratio="3/2" sizes="(min-width: 768px) 50vw, 100vw" caption={pick(PHOTOS.chottJerid.place, locale)} />
          </div>
        </div>

        <div className="container-x mt-16 md:mt-24">
          <ol className="grid border-t border-rule md:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <li
                key={n}
                className={`reveal border-b border-rule py-8 md:border-b-0 md:py-10 ${n > 1 ? "md:border-l md:pl-10" : ""} ${n < 3 ? "md:pr-10" : ""}`}
              >
                <p className="index-num">{pad2(n)}</p>
                <h3 className="mt-4 font-serif text-2xl md:text-3xl">{t(`hidden${n}Title` as "hidden1Title")}</h3>
                <p className="mt-4 text-muted">{t(`hidden${n}Body` as "hidden1Body")}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="container-x mt-16 grid gap-6 md:grid-cols-12">
          <div className="reveal md:col-span-4 md:col-start-2">
            <Photo src="tataouineKsar" locale={locale} ratio="4/3" sizes="(min-width: 768px) 33vw, 100vw" caption={pick(PHOTOS.tataouineKsar.place, locale)} />
          </div>
          <div className="reveal md:col-span-5 md:col-start-7 md:mt-24">
            <Photo src="djerbaStarlings" locale={locale} ratio="3/2" sizes="(min-width: 768px) 40vw, 100vw" caption={pick(PHOTOS.djerbaStarlings.place, locale)} />
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {testimonials.length > 0 ? (
        <section className="container-x py-24 md:py-36" aria-labelledby="testimonials-title">
          <SectionHeading index="04" eyebrow={t("testimonialsEyebrow")} title={<span id="testimonials-title">{t("testimonialsTitle")}</span>} size="md" />
          <div className="mt-14 grid gap-14 md:grid-cols-12">
            {testimonials.map((q, i) => (
              <figure
                key={q.id}
                className={`reveal ${i === 0 ? "md:col-span-7" : "md:col-span-5"} ${i === 2 ? "md:col-start-8" : ""} border-t border-rule pt-8`}
              >
                <blockquote className={`font-serif ${i === 0 ? "text-3xl md:text-[2.6rem]" : "text-2xl"} leading-snug`}>
                  “{tr(q, "quote", locale)}”
                </blockquote>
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
        </section>
      ) : null}

      {/* Bespoke CTA */}
      <section className="container-x" aria-labelledby="bespoke-title">
        <div className="grid items-stretch gap-0 border border-rule bg-surface md:grid-cols-12">
          <div className="relative min-h-[320px] md:col-span-5">
            <Photo src="djerbaShore" locale={locale} sizes="(min-width: 768px) 40vw, 100vw" showCredit={false} className="absolute inset-0" />
          </div>
          <div className="flex flex-col justify-between gap-12 p-8 md:col-span-7 md:p-14 lg:p-20">
            <div className="reveal">
              <p className="eyebrow">{t("bespokeEyebrow")}</p>
              <h2 id="bespoke-title" className="display-md mt-5">
                {t("bespokeTitle")}
              </h2>
              <p className="lead mt-6 max-w-lg">{t("bespokeBody")}</p>
              <Link href="/sur-mesure" className="btn btn-primary mt-10">
                {t("bespokeCta")}
                <ArrowRight size={16} strokeWidth={1.25} aria-hidden />
              </Link>
            </div>
            <div className="flex items-center gap-5 border-t border-rule pt-8">
              <FakeQr seed="home-wechat" label={t("contactWechat")} size={80} />
              <div>
                <p className="text-sm">{t("contactWechat")}</p>
                <p className="mt-1 text-xs text-muted">WeChat ID · JasminSecretTN</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
