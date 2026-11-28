/**
 * next/image loader.
 * - Unsplash's CDN (imgix) resizes and picks the best format itself, so the
 *   browser requests the exact width it needs straight from it instead of the
 *   Next.js optimizer downloading multi-megabyte originals.
 * - Local photos (`/photos/<name>.webp`) exist in three pre-built widths
 *   (`<name>-w640.webp`, `-w1080`, `-w1800`): the smallest one that covers the
 *   requested width is served. Hosting them here also keeps them fast from China.
 */
const LOCAL_WIDTHS = [640, 1080, 1800] as const;

export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }): string {
  if (src.startsWith("https://images.unsplash.com/")) {
    const url = new URL(src);
    url.searchParams.set("auto", "format");
    url.searchParams.set("fit", "max");
    url.searchParams.set("w", String(width));
    url.searchParams.set("q", String(quality ?? 70));
    return url.toString();
  }
  const local = src.match(/^\/photos\/([a-z0-9-]+)\.webp$/);
  if (local) {
    const w = LOCAL_WIDTHS.find((lw) => lw >= width) ?? LOCAL_WIDTHS[LOCAL_WIDTHS.length - 1];
    return `/photos/${local[1]}-w${w}.webp`;
  }
  return src;
}
