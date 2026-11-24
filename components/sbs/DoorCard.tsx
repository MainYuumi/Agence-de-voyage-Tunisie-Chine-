import Image from "next/image";
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { SINGLE_DOOR, SingleDoorSvg } from "./DoorArt";
import { TILE_BACKGROUND } from "./tileBackground";

type Props = {
  href: string;
  image: { src: string; alt: string };
  idPrefix: string;
  /** Text block under the door. */
  children: ReactNode;
  sizes?: string;
  className?: string;
};

/**
 * A circuit card shaped as a Sidi Bou Saïd door. On hover or keyboard focus
 * the leaf swings open in 3D and reveals the photo of the place. Pure CSS:
 * ajar by default on touch screens, a fade instead of a rotation under
 * reduced motion.
 */
export function DoorCard({ href, image, idPrefix, children, sizes = "(min-width: 1024px) 30vw, 90vw", className = "" }: Props) {
  return (
    <Link href={href} className={`group block focus-visible:outline-none ${className}`}>
      <div
        className="relative rounded-t-full p-[8px] transition-transform duration-500 ease-[var(--ease-soft)] group-hover:-translate-y-1 group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-blue-deep"
        style={{ backgroundImage: TILE_BACKGROUND, backgroundSize: "22px 22px" }}
      >
        <div className="relative [perspective:2400px]" style={{ aspectRatio: `${SINGLE_DOOR.width} / ${SINGLE_DOOR.height}` }}>
          {/* The place, behind the door. */}
          <div className="absolute inset-0 overflow-hidden rounded-t-full bg-sky">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes={sizes}
              className="object-cover transition-transform duration-[900ms] ease-[var(--ease-soft)] group-hover:scale-[1.06] group-focus-visible:scale-[1.06]"
            />
            <div aria-hidden className="pointer-events-none absolute inset-0 rounded-t-full shadow-[inset_14px_0_22px_-10px_rgba(11,61,110,0.45)]" />
          </div>
          {/* The leaf, hinged on the left. scaleY offsets the perspective growth of the near edge,
              so the open leaf stays within the frame instead of covering the title. */}
          <div
            aria-hidden
            className="absolute inset-0 origin-left transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.65,0,0.25,1)] will-change-transform group-hover:[transform:rotateY(-72deg)_scaleY(0.86)] group-focus-visible:[transform:rotateY(-72deg)_scaleY(0.86)] [@media(hover:none)]:[transform:rotateY(-32deg)] motion-reduce:transition-opacity motion-reduce:group-hover:[transform:none] motion-reduce:group-hover:opacity-0 motion-reduce:group-focus-visible:[transform:none] motion-reduce:group-focus-visible:opacity-0 motion-reduce:[@media(hover:none)]:[transform:none] motion-reduce:[@media(hover:none)]:opacity-0"
          >
            <SingleDoorSvg idPrefix={idPrefix} />
          </div>
        </div>
      </div>
      <div className="mt-6">{children}</div>
    </Link>
  );
}
