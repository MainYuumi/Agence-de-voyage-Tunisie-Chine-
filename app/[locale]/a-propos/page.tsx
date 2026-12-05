import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Photo } from "@/components/ui/Photo";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { pad2 } from "@/lib/format";
import { PHOTOS } from "@/lib/images";
import { pick } from "@/lib/localized";
import { buildMetadata } from "@/lib/site";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });
  return buildMetadata({ locale, path: "/a-propos", title: t("metaTitle"), description: t("metaDescription"), image: PHOTOS.kerkennahBoat.src });
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "about" });
  const commitments = [1, 2, 3, 4] as const;

  return (
    <>
      <section className="container-x pb-16 pt-16 md:pb-24 md:pt-24">
        <SectionHeading as="h1" size="xl" eyebrow={t("eyebrow")} title={t("title")} className="max-w-5xl" />
        <p className="lead reveal mt-10 max-w-2xl">{t("lead")}</p>
      </section>

      <div className="container-x grid gap-6 md:grid-cols-12">
        <Photo src="kerkennahBoat" locale={locale} ratio="3/2" sizes="(min-width: 768px) 60vw, 100vw" caption={pick(PHOTOS.kerkennahBoat.place, locale)} className="reveal md:col-span-7" />
        <Photo src="sbsDoor" locale={locale} ratio="4/5" sizes="(min-width: 768px) 35vw, 100vw" caption={pick(PHOTOS.sbsDoor.place, locale)} className="reveal md:col-span-4 md:col-start-9 md:mt-32" />
      </div>

      <section className="container-x mt-24 grid gap-10 md:mt-36 md:grid-cols-12">
        <p className="eyebrow md:col-span-3">
          <span className="index-num mr-4">01</span>
          {t("storyTitle")}
        </p>
        <div className="prose-editorial reveal text-lg leading-relaxed md:col-span-7">
          <p>{t("story1")}</p>
          <p>{t("story2")}</p>
        </div>
      </section>

      <section className="mt-24 bg-surface py-20 md:mt-36 md:py-28" aria-labelledby="commitments-title">
        <div className="container-x">
          <SectionHeading index="02" eyebrow={t("commitmentsTitle")} title={<span id="commitments-title">{t("commitmentsTitle")}</span>} size="md" />
          <ol className="mt-14 grid border-t border-rule md:grid-cols-2">
            {commitments.map((n) => (
              <li key={n} className={`reveal border-b border-rule py-10 ${n % 2 === 0 ? "md:border-l md:pl-12" : "md:pr-12"}`}>
                <p className="index-num">{pad2(n)}</p>
                <h3 className="mt-4 font-serif text-3xl">{t(`c${n}Title`)}</h3>
                <p className="mt-4 max-w-md text-muted">{t(`c${n}Body`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-x mt-24 grid gap-10 md:mt-36 md:grid-cols-12">
        <div className="md:col-span-5">
          <Photo src="sbsMarina" locale={locale} ratio="1/1" sizes="(min-width: 768px) 40vw, 100vw" caption={pick(PHOTOS.sbsMarina.place, locale)} />
        </div>
        <div className="reveal md:col-span-5 md:col-start-7 md:self-center">
          <p className="eyebrow">
            <span className="index-num mr-4">03</span>
            {t("teamTitle")}
          </p>
          <p className="mt-6 font-serif text-3xl leading-snug md:text-4xl">{t("teamBody")}</p>
          <Link href="/contact" className="btn btn-primary mt-10">
            {t("cta")}
          </Link>
        </div>
      </section>
    </>
  );
}
