import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Photo } from "@/components/ui/Photo";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { formatDate, pad2 } from "@/lib/format";
import { PHOTOS } from "@/lib/images";
import { tr } from "@/lib/localized";
import { getArticles } from "@/lib/queries";
import { buildMetadata } from "@/lib/site";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "journal" });
  return buildMetadata({ locale, path: "/journal", title: t("metaTitle"), description: t("metaDescription"), image: PHOTOS.tozeurCamel.src });
}

export default async function JournalPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, articles] = await Promise.all([getTranslations({ locale, namespace: "journal" }), getArticles()]);
  const [lead, ...rest] = articles;

  return (
    <>
      <section className="container-x pb-14 pt-16 md:pb-20 md:pt-24">
        <div className="grid gap-10 md:grid-cols-12">
          <SectionHeading as="h1" size="xl" eyebrow={t("eyebrow")} title={t("title")} className="md:col-span-8" />
          <p className="lead reveal md:col-span-4 md:self-end">{t("lead")}</p>
        </div>
      </section>

      {lead ? (
        <section className="container-x">
          <Link href={`/journal/${lead.slug}`} className="img-zoom group grid gap-8 border-t border-rule pt-10 md:grid-cols-12 md:gap-10">
            <div className="reveal md:col-span-8">
              <Photo src={lead.coverImage} locale={locale} ratio="16/9" sizes="(min-width: 768px) 66vw, 100vw" priority />
            </div>
            <div className="reveal md:col-span-4 md:self-end">
              <p className="caption">
                {formatDate(lead.publishedAt, locale)} · {t("by", { author: lead.author })}
              </p>
              <h2 className="mt-4 font-serif text-4xl leading-[1.05] transition-colors group-hover:text-earth-deep md:text-5xl">{tr(lead, "title", locale)}</h2>
              <p className="mt-5 text-muted">{tr(lead, "excerpt", locale)}</p>
            </div>
          </Link>
        </section>
      ) : null}

      {rest.length > 0 ? (
        <section className="container-x mt-20 md:mt-28">
          <ol className="grid gap-x-10 gap-y-16 md:grid-cols-12">
            {rest.map((a, i) => (
              <li key={a.id} className={`reveal ${i === 0 ? "md:col-span-5" : i === 1 ? "md:col-span-6 md:col-start-7 md:mt-32" : "md:col-span-5 md:col-start-2"}`}>
                <Link href={`/journal/${a.slug}`} className="img-zoom group block">
                  <Photo src={a.coverImage} locale={locale} ratio={i === 1 ? "3/2" : "4/5"} sizes="(min-width: 768px) 45vw, 100vw" />
                  <p className="index-num mt-6">{pad2(i + 2)}</p>
                  <p className="caption mt-3">{formatDate(a.publishedAt, locale)}</p>
                  <h2 className="mt-3 font-serif text-3xl leading-tight transition-colors group-hover:text-earth-deep">{tr(a, "title", locale)}</h2>
                  <p className="mt-3 text-muted">{tr(a, "excerpt", locale)}</p>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </>
  );
}
