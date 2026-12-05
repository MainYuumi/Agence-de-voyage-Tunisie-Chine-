import { turnstileKeys } from "@/lib/env";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { BespokeForm } from "@/components/forms/BespokeForm";
import { COMPANY } from "@/lib/company";
import { Photo } from "@/components/ui/Photo";
import { prisma } from "@/lib/prisma";
import { addDays, toDateInput, todayUtc } from "@/lib/format";
import { PHOTOS } from "@/lib/images";
import { tr } from "@/lib/localized";
import { buildMetadata } from "@/lib/site";

/** The earliest date offered moves with the calendar: rebuilt at least once an hour. */
export const revalidate = 3600;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "bespoke" });
  return buildMetadata({ locale, path: "/sur-mesure", title: t("metaTitle"), description: t("metaDescription"), image: PHOTOS.sousseMedina.src });
}

export default async function BespokePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, home, experiences, tourRows] = await Promise.all([
    getTranslations({ locale, namespace: "bespoke" }),
    getTranslations({ locale, namespace: "home" }),
    prisma.experience.findMany({ where: { published: true }, select: { slug: true, titleZh: true, titleFr: true, titleEn: true, placeZh: true, placeFr: true, placeEn: true } }),
    prisma.tour.findMany({ where: { published: true }, select: { slug: true, durationDays: true, titleZh: true, titleFr: true, titleEn: true } }),
  ]);
  const tours = Object.fromEntries(tourRows.map((x) => [x.slug, { label: tr(x, "title", locale), days: x.durationDays }]));
  const labels = Object.fromEntries(experiences.map((e) => [e.slug, `${tr(e, "title", locale)} · ${tr(e, "place", locale)}`]));

  return (
    <div className="container-x grid gap-14 py-16 md:py-24 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <p className="eyebrow">{t("eyebrow")}</p>
        <h1 className="display-lg mt-5">{t("title")}</h1>
        <p className="lead mt-6">{t("lead")}</p>
        <div className="mt-12 hidden lg:block">
          <Photo src="sousseMedina" locale={locale} ratio="3/4" sizes="30vw" />
        </div>
        {COMPANY.wechat ? (
          <div className="mt-10 border-t border-rule pt-6">
            <p className="text-sm text-muted">
              {home("contactWechat")} · {COMPANY.wechat}
            </p>
          </div>
        ) : null}
      </div>
      <div className="lg:col-span-7 lg:col-start-6">
        <Suspense fallback={null}>
          <BespokeForm turnstileSiteKey={turnstileKeys().siteKey} minDate={toDateInput(addDays(todayUtc(), 14))} experiences={labels} tours={tours} />
        </Suspense>
      </div>
    </div>
  );
}
