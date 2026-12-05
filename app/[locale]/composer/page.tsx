import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { TripComposer } from "@/components/ai/TripComposer";
import { Link } from "@/i18n/navigation";
import { aiEnabled } from "@/lib/ai/config";
import { loadCatalogue } from "@/lib/ai/catalogue";
import { turnstileKeys } from "@/lib/env";
import { PHOTOS } from "@/lib/images";
import { buildMetadata } from "@/lib/site";

// The feature exists only when an AI key is configured: decided on each request, not frozen at build time.
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "composer" });
  return buildMetadata({ locale, path: "/composer", title: t("metaTitle"), description: t("metaDescription"), image: PHOTOS.sousseMedina.src });
}

export default async function ComposerPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  // Without AI_API_KEY the feature does not exist.
  if (!aiEnabled()) notFound();
  const [t, catalogue] = await Promise.all([getTranslations({ locale, namespace: "composer" }), loadCatalogue(locale)]);

  return (
    <div className="container-x py-16 md:py-24">
      <p className="eyebrow">{t("eyebrow")}</p>
      <h1 className="display-lg mt-5 max-w-3xl">{t("title")}</h1>
      <p className="lead mt-6 max-w-2xl">{t("lead")}</p>
      <div className="mt-12">
        <TripComposer catalogue={catalogue} turnstileSiteKey={turnstileKeys().siteKey} />
      </div>
      <p className="mt-16 text-sm">
        <Link href="/recherche-photo" className="link-line">
          {t("photoLink")}
        </Link>
      </p>
    </div>
  );
}
