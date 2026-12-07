import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { fontVariablesFor } from "@/lib/fonts";
import { SITE_URL, htmlLang } from "@/lib/site";
import { Header } from "@/components/layout/Header";
import { NavigationProgress } from "@/components/layout/NavigationProgress";
import { Footer } from "@/components/layout/Footer";
import { DoorIntro, INTRO_BOOT_SCRIPT } from "@/components/sbs/DoorIntro";
import { RevealProvider } from "@/components/ui/Reveal";
import { ComposerLauncher } from "@/components/ai/ComposerLauncher";
import { aiEnabled } from "@/lib/ai/config";
import { LAUNCHER_PHOTO, SUGGESTION_PHOTOS } from "@/lib/composer-postcards";
import { pick } from "@/lib/localized";
import { getPublishedTourCount } from "@/lib/queries";
import { VisitorProvider } from "@/components/layout/VisitorProvider";

const CLIENT_NAMESPACES = [
  "common",
  "tour",
  "bookingWidget",
  "options",
  "booking",
  "payment",
  "auth",
  "account",
  "bespoke",
  "interests",
  "budgets",
  "guideLanguages",
  "contact",
  "errors",
  "validation",
  "status",
  "regions",
  "composer",
  "photoSearch",
  "tours",
] as const;

type Props = { children: ReactNode; params: Promise<{ locale: string }> };

// Public pages are built once per language and cached; saving in the back office rebuilds them
// (revalidateSite). The header reads the session in the browser (VisitorProvider).
// Safety net: even without a save in the back office (a seed run by hand, a database edited directly),
// a page is rebuilt from the database at most an hour after it was last built.
export const revalidate = 3600;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: "#FBFCFD",
  colorScheme: "light",
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${t("siteName")} · ${t("siteNameAlt")}`, template: `%s · ${t("siteName")}` },
    description: t("description"),
    applicationName: "Jasmin Secret",
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [t, home, meta] = await Promise.all([
    getTranslations({ locale, namespace: "nav" }),
    getTranslations({ locale, namespace: "home" }),
    getTranslations({ locale, namespace: "meta" }),
  ]);
  const tourCount = aiEnabled() ? await getPublishedTourCount() : 0;
  const all = await getMessages();
  // Only the namespaces used by client components are serialized to the browser.
  const clientMessages = Object.fromEntries(CLIENT_NAMESPACES.map((ns) => [ns, all[ns]]));

  return (
    <html lang={htmlLang(locale)} className={fontVariablesFor(locale)} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="min-h-screen bg-sand text-ink">
        {/* Decides before first paint whether the door intro plays (see DoorIntro). */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_BOOT_SCRIPT }} />
        <noscript>
          <style>{`.reveal{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <NextIntlClientProvider messages={clientMessages}>
          <VisitorProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-ink focus:px-4 focus:py-3 focus:text-surface"
          >
            {t("skip")}
          </a>
          <Header />
          {/* useSearchParams needs a Suspense boundary. */}
          <Suspense fallback={null}>
            <NavigationProgress />
          </Suspense>
          <RevealProvider>
            <main id="main" tabIndex={-1} className="outline-none">
              {children}
            </main>
          </RevealProvider>
          <Footer />
          {aiEnabled() ? (
            <ComposerLauncher
              count={tourCount}
              photo={{ src: LAUNCHER_PHOTO.src, alt: pick(LAUNCHER_PHOTO.alt, locale), credit: LAUNCHER_PHOTO.credit }}
              suggestionPhotos={SUGGESTION_PHOTOS.map((p) => p.src)}
            />
          ) : null}
          <DoorIntro
            labels={{
              enter: home("introEnter"),
              hint: home("introHint"),
              skip: home("introSkip"),
              brand: `${meta("siteName")} · ${meta("siteNameAlt")}`,
            }}
          />
          </VisitorProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
