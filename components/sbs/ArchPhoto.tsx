import Image from "next/image";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";

type Photo = { src: string; alt: string };

/**
 * A photo in a Sidi Bou Saïd arch, with a passe-partout: a 1 px deep-blue line
 * set 8 px outside the arch. The arch keeps one aspect ratio, so a row of them
 * lines up at the same height. Colours are left as photographed (no filter).
 *
 * Inside a `group` link, hovering slowly zooms the photo and fades in a dark
 * veil at the bottom carrying `hoverLabel`.
 */
export function ArchPhoto({
  image,
  sizes,
  aspect = "aspect-[3/4]",
  hoverLabel,
  priority = false,
  className = "",
}: {
  image: Photo;
  sizes: string;
  aspect?: string;
  hoverLabel?: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div className={`rounded-t-full border border-blue-deep p-2 ${className}`}>
      <div className={`relative overflow-hidden rounded-t-full bg-rule/40 ${aspect}`}>
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover transition-transform duration-[800ms] ease-[var(--ease-soft)] group-hover:scale-[1.06] group-focus-visible:scale-[1.06] motion-reduce:transition-none"
        />
        {hoverLabel ? (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 flex h-2/5 items-end justify-center bg-gradient-to-t from-ink/70 via-ink/25 to-transparent pb-6 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
          >
            <span className="flex items-center gap-2 text-sm font-semibold tracking-wide text-chaux">
              {hoverLabel}
              <ArrowRight size={16} strokeWidth={1.5} />
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** A circuit card: the arched photo, then its text. The whole card is one link. */
export function ArchCard({
  href,
  image,
  hoverLabel,
  sizes = "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw",
  children,
  className = "",
}: {
  href: string;
  image: Photo;
  hoverLabel: string;
  sizes?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-deep ${className}`}
    >
      <ArchPhoto image={image} sizes={sizes} hoverLabel={hoverLabel} />
      <div className="mt-6">{children}</div>
    </Link>
  );
}
