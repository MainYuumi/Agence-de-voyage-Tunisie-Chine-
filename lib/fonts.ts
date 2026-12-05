import { Instrument_Serif, Manrope } from "next/font/google";
import localFont from "next/font/local";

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

// Chinese headings: Noto Serif SC (regular, SIL OFL), cut down to the 460 or so characters the site's headings,
// menu and buttons use (assets/fonts/NotoSerifSC-Regular-titles.woff2, 80 kB, one file instead of the ~18 slices
// of ~40 kB that Google's version fetched per page). Any other character, e.g. in a title typed later in the back
// office, falls back to the system serif (see --font-serif in globals.css). Never preloaded: only Chinese pages use it.
// How it was made, and how to redo it: README, « Polices ».
export const notoSerifSC = localFont({
  src: "../assets/fonts/NotoSerifSC-Regular-titles.woff2",
  weight: "400",
  style: "normal",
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
