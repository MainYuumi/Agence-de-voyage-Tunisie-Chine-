import { Instrument_Serif, Manrope, Noto_Serif_SC } from "next/font/google";

export const instrumentSerif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin", "latin-ext"],
  variable: "--font-instrument",
  display: "swap",
});

export const manrope = Manrope({
  subsets: ["latin", "latin-ext"],
  variable: "--font-manrope",
  display: "swap",
});

// Chinese headings use Noto Serif SC (weight 400 only), split by unicode-range
// and never preloaded. Chinese body text uses the system fonts (PingFang SC,
// Microsoft YaHei, Noto Sans CJK SC on Android): a Noto Sans SC webfont cost
// ~1.7 MB per page because running text touches dozens of font slices.
export const notoSerifSC = Noto_Serif_SC({
  weight: ["400"],
  variable: "--font-noto-serif-sc",
  display: "swap",
  preload: false,
});

const LATIN = [instrumentSerif.variable, manrope.variable];
const CJK = [notoSerifSC.variable];

/**
 * Font variables for <html>. Noto Serif SC is only attached on
 * Chinese pages: elsewhere the few Chinese characters (logo, language switch)
 * use the system CJK font, which saves several hundred kilobytes per page.
 */
export function fontVariablesFor(locale: string): string {
  return (locale === "zh" ? [...LATIN, ...CJK] : LATIN).join(" ");
}

export const fontVariables = [...LATIN, ...CJK].join(" ");
