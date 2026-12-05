import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Photo } from "@/components/ui/Photo";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { formatCny, formatEur, pad2 } from "@/lib/format";
import { PHOTOS } from "@/lib/images";
import { tr } from "@/lib/localized";
import { getExperiences } from "@/lib/queries";
import { buildMetadata } from "@/lib/site";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "experiences" });
  return buildMetadata({ locale, path: "/experiences", title: t("metaTitle"), description: t("metaDescription"), image: PHOTOS.douzDune.src });
}

export default async function ExperiencesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, c, items] = await Promise.all([
    getTranslations({ locale, namespace: "experiences" }),
    getTranslations({ locale, namespace: "common" }),
    getExperiences(),
  ]);

  return (
    <>
      <section className="container-x pb-16 pt-16 md:pb-24 md:pt-24">
        <div className="grid gap-10 md:grid-cols-12">
          <SectionHeading as="h1" size="xl" eyebrow={t("eyebrow")} title={t("title")} className="md:col-span-8" />
          <p className="lead reveal md:col-span-4 md:self-end">{t("lead")}</p>
        </div>
      </section>

      <ol className="container-x space-y-20 md:space-y-32">
        {items.map((e, i) => {
          const flip = i % 2 === 1;
          return (
            <li key={e.id} id={e.slug} className="grid scroll-mt-28 gap-8 md:grid-cols-12 md:gap-10">
              <div className={`reveal md:col-span-6 ${flip ? "md:order-2 md:col-start-7" : ""} ${i % 3 === 2 ? "md:col-span-7" : ""}`}>
                <Photo src={e.image} locale={locale} ratio={i % 3 === 1 ? "4/5" : "3/2"} sizes="(min-width: 768px) 50vw, 100vw" caption={tr(e, "place", locale)} />
              </div>
              <div className={`reveal md:col-span-5 md:self-center ${flip ? "md:order-1 md:col-start-1" : "md:col-start-8"}`}>
                <p className="index-num">{pad2(i + 1)}</p>
                <h2 className="mt-4 font-serif text-4xl leading-[1.05] md:text-5xl">{tr(e, "title", locale)}</h2>
                <p className="mt-6 leading-relaxed text-muted">{tr(e, "description", locale)}</p>
                <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-rule pt-6">
                  <div>
                    <dt className="caption">{t("duration")}</dt>
                    <dd className="mt-1 font-serif text-2xl">{c("hours", { count: e.durationHours })}</dd>
                  </div>
                  <div>
                    <dt className="caption">{t("price")}</dt>
                    <dd className="mt-1 font-serif text-2xl">
                      {formatEur(e.priceEur, locale)} <span className="font-sans text-xs text-muted">{t("perPerson")}</span>
                    </dd>
                    <dd className="text-xs text-muted">{c("indicative", { amount: formatCny(e.priceEur, locale) })}</dd>
                  </div>
                </dl>
                <Link href={`/sur-mesure?experience=${e.slug}`} className="link-line mt-8 inline-flex items-center gap-2 text-sm font-semibold">
                  {t("addToTrip")}
                  <ArrowRight size={14} strokeWidth={1.25} aria-hidden />
                </Link>
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
