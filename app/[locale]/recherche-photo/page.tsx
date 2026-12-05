import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PhotoSearch } from "@/components/ai/PhotoSearch";
import { aiEnabled } from "@/lib/ai/config";
import { PHOTOS } from "@/lib/images";
import { buildMetadata } from "@/lib/site";

// The feature exists only when an AI key is configured: decided on each request, not frozen at build time.
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "photoSearch" });
  return buildMetadata({ locale, path: "/recherche-photo", title: t("metaTitle"), description: t("metaDescription"), image: PHOTOS.tozeurScarves.src });
}

export default async function PhotoSearchPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (!aiEnabled()) notFound();
  const t = await getTranslations({ locale, namespace: "photoSearch" });

  return (
    <div className="container-x py-16 md:py-24">
      <p className="eyebrow">{t("eyebrow")}</p>
      <h1 className="display-lg mt-5 max-w-3xl">{t("title")}</h1>
      <p className="lead mt-6 max-w-2xl">{t("lead")}</p>
      <div className="mt-12 max-w-5xl">
        <PhotoSearch />
      </div>
    </div>
  );
}
