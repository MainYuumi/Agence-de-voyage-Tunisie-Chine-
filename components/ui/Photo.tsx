import Image from "next/image";
import { creditLine, resolvePhoto } from "@/lib/images";
import { pick } from "@/lib/localized";

type Props = {
  /** Photo library key, or an absolute URL. */
  src: string;
  locale: string;
  alt?: string;
  credit?: string;
  sizes: string;
  /** CSS aspect ratio, e.g. "4/5". Omit to fill a sized parent. */
  ratio?: string;
  priority?: boolean;
  caption?: string;
  showCredit?: boolean;
  className?: string;
  imgClassName?: string;
};

/** next/image wrapper: library lookup, localized alt text, small-caps caption. */
export function Photo({
  src,
  locale,
  alt,
  credit,
  sizes,
  ratio,
  priority,
  caption,
  showCredit = true,
  className = "",
  imgClassName = "",
}: Props) {
  const photo = resolvePhoto(src);
  const url = photo?.src ?? src;
  const altText = alt ?? (photo ? pick(photo.alt, locale) : "");
  const creditText = credit ?? photo?.credit;

  const image = (
    <div className={`relative overflow-hidden bg-rule/40 ${ratio ? "" : "h-full"}`} style={ratio ? { aspectRatio: ratio } : undefined}>
      <Image
        src={url}
        alt={altText}
        fill
        sizes={sizes}
        priority={priority}
        className={`object-cover ${imgClassName}`}
      />
    </div>
  );

  if (!caption && !(showCredit && creditText)) return <div className={className}>{image}</div>;

  return (
    <figure className={className}>
      {image}
      <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        {caption ? <span className="caption">{caption}</span> : <span />}
        {showCredit && creditText ? <span className="text-[0.68rem] text-muted">© {creditLine(creditText)}</span> : null}
      </figcaption>
    </figure>
  );
}
