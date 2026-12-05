import { headers } from "next/headers";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { fontVariablesFor } from "@/lib/fonts";
import { DEMO_MODE, SITE_URL, htmlLang } from "@/lib/site";
import { Header } from "@/components/layout/Header";
import { NavigationProgress } from "@/components/layout/NavigationProgress";
import { Footer } from "@/components/layout/Footer";
import { DoorIntro, INTRO_BOOT_SCRIPT } from "@/components/sbs/DoorIntro";
import { RevealProvider } from "@/components/ui/Reveal";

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
] as const;

type Props = { children: ReactNode; params: Promise<{ locale: string }> };

// Content comes from the database (editable in the back office) and the header
// depends on the session, so pages are rendered per request.
export const dynamic = "force-dynamic";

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
  // Content-Security-Policy nonce of this request (middleware.ts).
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [t, home, meta, footer] = await Promise.all([
    getTranslations({ locale, namespace: "nav" }),
    getTranslations({ locale, namespace: "home" }),
    getTranslations({ locale, namespace: "meta" }),
    getTranslations({ locale, namespace: "footer" }),
  ]);
  const all = await getMessages();
  // Only the namespaces used by client components are serialized to the browser.
  const clientMessages = Object.fromEntries(CLIENT_NAMESPACES.map((ns) => [ns, all[ns]]));

  return (
    <html lang={htmlLang(locale)} className={fontVariablesFor(locale)} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="min-h-screen bg-sand text-ink">
        {/* Decides before first paint whether the door intro plays (see DoorIntro). */}
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: INTRO_BOOT_SCRIPT }} />
        <noscript>
          <style>{`.reveal{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <NextIntlClientProvider messages={clientMessages}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-ink focus:px-4 focus:py-3 focus:text-surface"
          >
            {t("skip")}
          </a>
          {/* In demo mode, the site says plainly what it is. */}
          {DEMO_MODE ? (
            <p className="border-b border-rule bg-surface px-4 py-1.5 text-center text-xs text-muted">{footer("demoBanner")}</p>
          ) : null}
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
          <DoorIntro
            labels={{
              enter: home("introEnter"),
              hint: home("introHint"),
              skip: home("introSkip"),
              brand: `${meta("siteName")} · ${meta("siteNameAlt")}`,
            }}
          />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
