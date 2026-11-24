"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";

export type StripItem = {
  slug: string;
  title: string;
  place: string;
  meta: string;
  price: string;
  image: { src: string; alt: string };
};

/**
 * Horizontal scrolling row of experiences: native scroll with snap points,
 * mouse drag, previous / next buttons, and arrow keys once the row has focus.
 */
export function ExperienceStrip({ items, labels }: { items: StripItem[]; labels: { region: string; previous: string; next: string } }) {
  const scroller = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const [dragging, setDragging] = useState(false);

  const step = () => {
    const el = scroller.current;
    const card = el?.querySelector<HTMLElement>("[data-card]");
    return card ? card.offsetWidth + 24 : 320;
  };
  const scroll = (dir: 1 | -1) => scroller.current?.scrollBy({ left: dir * step(), behavior: "smooth" });

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !scroller.current) return;
    drag.current = { x: e.clientX, left: scroller.current.scrollLeft, moved: false };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || !scroller.current) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true;
      setDragging(true);
      scroller.current.setPointerCapture(e.pointerId);
    }
    if (d.moved) scroller.current.scrollLeft = d.left - dx;
  };
  const endDrag = () => {
    drag.current = null;
    // Let the click that ends a drag be swallowed, then restore snapping.
    window.setTimeout(() => setDragging(false), 0);
  };

  return (
    <div className="relative">
      <div className="container-x flex justify-end gap-2">
        <button type="button" onClick={() => scroll(-1)} className="btn btn-outline btn-sm px-3" aria-label={labels.previous}>
          <ArrowLeft size={16} strokeWidth={1.25} />
        </button>
        <button type="button" onClick={() => scroll(1)} className="btn btn-outline btn-sm px-3" aria-label={labels.next}>
          <ArrowRight size={16} strokeWidth={1.25} />
        </button>
      </div>

      <div
        ref={scroller}
        role="region"
        aria-label={labels.region}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={(e) => {
          if (dragging) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
        className={`mt-8 flex gap-6 overflow-x-auto pb-6 [scrollbar-width:thin] focus-visible:outline-offset-[-2px] ${
          dragging ? "cursor-grabbing select-none" : "cursor-grab snap-x snap-mandatory"
        } scroll-px-5 px-5 md:scroll-px-10 md:px-10 xl:scroll-px-16 xl:px-16`}
      >
        {items.map((item, i) => (
          <Link
            key={item.slug}
            href={`/experiences#${item.slug}`}
            data-card
            draggable={false}
            className="group w-[78vw] shrink-0 snap-start sm:w-[22rem] lg:w-[25rem]"
          >
            <div className="relative aspect-[3/4] overflow-hidden rounded-t-full bg-sky">
              <Image
                src={item.image.src}
                alt={item.image.alt}
                fill
                draggable={false}
                sizes="(min-width: 1024px) 25rem, (min-width: 640px) 22rem, 78vw"
                className="object-cover transition-transform duration-[900ms] ease-[var(--ease-soft)] group-hover:scale-[1.07]"
              />
            </div>
            <p className="index-num mt-5">{String(i + 1).padStart(2, "0")}</p>
            <h3 className="mt-2 font-serif text-3xl leading-tight transition-colors group-hover:text-blue">{item.title}</h3>
            <p className="mt-2 text-sm text-muted">
              {item.place} · {item.meta}
            </p>
            <p className="mt-1 text-sm">{item.price}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
