/**
 * next/image loader. Unsplash's CDN (imgix) resizes and picks the best format
 * itself, so the browser requests the exact width it needs straight from it
 * instead of the Next.js optimizer downloading multi-megabyte originals.
 */
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }): string {
  if (src.startsWith("https://images.unsplash.com/")) {
    const url = new URL(src);
    url.searchParams.set("auto", "format");
    url.searchParams.set("fit", "max");
    url.searchParams.set("w", String(width));
    url.searchParams.set("q", String(quality ?? 70));
    return url.toString();
  }
  return src;
}
