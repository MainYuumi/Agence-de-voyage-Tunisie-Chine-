import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Photo } from "@/components/ui/Photo";
import { formatDate } from "@/lib/format";
import { RichText } from "@/components/ui/RichText";
import { photoSrc, resolvePhoto } from "@/lib/images";
import { pick, tr } from "@/lib/localized";
import { prisma } from "@/lib/prisma";
import { routing } from "@/i18n/routing";
import { getArticleBySlug, getPublishedArticleSlugs } from "@/lib/queries";
import { SITE_URL, buildMetadata, localePath, jsonLdString } from "@/lib/site";

type Props = { params: Promise<{ locale: string; slug: string }> };

/** Every published article in every language is built ahead; a new one is built on its first visit. */
export async function generateStaticParams() {
  const slugs = await getPublishedArticleSlugs();
  return routing.locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const a = await getArticleBySlug(slug);
  if (!a) return {};
  const meta = buildMetadata({
    locale,
    path: `/journal/${a.slug}`,
    title: tr(a, "title", locale),
    description: tr(a, "excerpt", locale),
    image: photoSrc(a.coverImage),
  });
  return { ...meta, openGraph: { ...meta.openGraph, type: "article", publishedTime: a.publishedAt.toISOString(), authors: [a.author] } };
}

/** Reading time: ~230 latin words or ~400 CJK characters per minute. */
function readingMinutes(text: string, locale: string) {
  const units = locale === "zh" ? text.replace(/\s/g, "").length / 400 : text.split(/\s+/).length / 230;
  return Math.max(1, Math.round(units));
}

export default async function ArticlePage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  const [t, more] = await Promise.all([
    getTranslations({ locale, namespace: "journal" }),
    prisma.article.findMany({ where: { published: true, id: { not: article.id } }, orderBy: { publishedAt: "desc" },
      take: 2,
      select: { id: true, slug: true, coverImage: true, titleZh: true, titleFr: true, titleEn: true, excerptZh: true, excerptFr: true, excerptEn: true, publishedAt: true },
    }),
  ]);
  const body = tr(article, "body", locale);
  const cover = resolvePhoto(article.coverImage);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: tr(article, "title", locale),
    description: tr(article, "excerpt", locale),
    image: photoSrc(article.coverImage),
    datePublished: article.publishedAt.toISOString(),
    author: { "@type": "Person", name: article.author },
    publisher: { "@type": "Organization", name: "Jasmin Secret" },
    mainEntityOfPage: `${SITE_URL}${localePath(locale, `/journal/${article.slug}`)}`,
    inLanguage: locale === "zh" ? "zh-Hans" : locale,
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      <header className="container-x pb-12 pt-12 md:pt-20">
        <Link href="/journal" className="caption link-quiet">
          {t("back")}
        </Link>
        <div className="mt-8 grid gap-8 md:grid-cols-12">
          <h1 className="display-xl reveal md:col-span-9">{tr(article, "title", locale)}</h1>
          <p className="caption reveal md:col-span-3 md:self-end">
            {formatDate(article.publishedAt, locale)}
            <br />
            {t("by", { author: article.author })} · {t("readingTime", { minutes: readingMinutes(body, locale) })}
          </p>
        </div>
      </header>

      <div className="container-x">
        <Photo
          src={article.coverImage}
          locale={locale}
          ratio="21/9"
          priority
          sizes="100vw"
          credit={article.coverCredit}
          caption={cover ? pick(cover.place, locale) : undefined}
        />
      </div>

      <div className="container-x mt-16 grid gap-10 md:grid-cols-12">
        <p className="lead md:col-span-3">{tr(article, "excerpt", locale)}</p>
        <div className="prose-editorial max-w-[38rem] text-lg leading-[1.8] md:col-span-7 md:col-start-5">
          <RichText text={body} />
        </div>
      </div>

      {more.length > 0 ? (
        <aside className="container-x mt-28 border-t border-rule pt-14" aria-labelledby="more-title">
          <h2 id="more-title" className="eyebrow">
            {t("more")}
          </h2>
          <ul className="mt-8 grid gap-10 md:grid-cols-2">
            {more.map((a) => (
              <li key={a.id}>
                <Link href={`/journal/${a.slug}`} className="img-zoom group grid grid-cols-[8rem_1fr] gap-6">
                  <Photo src={a.coverImage} locale={locale} ratio="1/1" sizes="128px" showCredit={false} />
                  <span>
                    <span className="caption block">{formatDate(a.publishedAt, locale)}</span>
                    <span className="mt-2 block font-serif text-2xl leading-tight group-hover:text-earth-deep">{tr(a, "title", locale)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      ) : null}
    </article>
  );
}
