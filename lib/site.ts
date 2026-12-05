import type { Metadata } from "next";
import { LOCALES, type Locale } from "./constants";
import { resolveDemoMode } from "./demo-mode";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/**
 * Test mode (DEMO_MODE="true", see lib/demo-mode.ts): off everywhere unless a test script, the CI or the Vitest /
 * Playwright configuration turns it on. Nothing visible to visitors depends on it. Server side only.
 */
export const DEMO_MODE = resolveDemoMode(process.env.DEMO_MODE);

/** Public path for a locale: Chinese has no prefix. */
export function localePath(locale: string, path: string): string {
  const clean = path === "/" ? "" : path;
  return locale === "zh" ? clean || "/" : `/${locale}${clean}`;
}

const OG_LOCALE: Record<Locale, string> = { zh: "zh_CN", fr: "fr_FR", en: "en_GB" };

type MetaInput = {
  locale: string;
  path: string;
  title: string;
  description: string;
  image?: string;
  noIndex?: boolean;
};

export function buildMetadata({ locale, path, title, description, image, noIndex }: MetaInput): Metadata {
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[l === "zh" ? "zh-Hans" : l] = `${SITE_URL}${localePath(l, path)}`;
  languages["x-default"] = `${SITE_URL}${localePath("zh", path)}`;

  const url = `${SITE_URL}${localePath(locale, path)}`;
  const ogImage = image ? `${image}?w=1200&h=630&fit=crop&q=75` : undefined;

  return {
    title,
    description,
    alternates: { canonical: url, languages },
    openGraph: {
      type: "website",
      url,
      title,
      description,
      siteName: "Jasmin Secret · 茉莉秘境",
      locale: OG_LOCALE[locale as Locale] ?? "zh_CN",
      images: ogImage ? [{ url: ogImage, width: 1200, height: 630 }] : undefined,
    },
    twitter: { card: "summary_large_image", title, description, images: ogImage ? [ogImage] : undefined },
    robots: noIndex ? { index: false, follow: false } : undefined,
  };
}

export function htmlLang(locale: string): string {
  return locale === "zh" ? "zh-Hans" : locale;
}

/**
 * JSON-LD for a <script type="application/ld+json">. "<" is escaped so that a "</script>"
 * typed in the admin (a title, a text) cannot close the tag and inject markup.
 */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
