"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { Link } from "@/i18n/navigation";

export type StripItem = {
  slug: string;
  title: string;
  place: string;
  meta: string;
  price: string;
  image: { src: string; alt: string };
};

/** Scrolling speed of the marquee, in pixels per second. */
const SPEED = 35;

function Card({ item, index, hidden = false }: { item: StripItem; index: number; hidden?: boolean }) {
  return (
    <li className="w-[78vw] shrink-0 sm:w-[22rem] lg:w-[25rem]">
      <Link href={`/experiences#${item.slug}`} className="group block" draggable={false} tabIndex={hidden ? -1 : undefined}>
        <div className="relative aspect-[3/4] overflow-hidden rounded-t-full bg-sky">
          <Image
            src={item.image.src}
            alt={hidden ? "" : item.image.alt}
            fill
            draggable={false}
            sizes="(min-width: 1024px) 25rem, (min-width: 640px) 22rem, 78vw"
            className="object-cover transition-transform duration-[900ms] ease-[var(--ease-soft)] group-hover:scale-[1.07]"
          />
        </div>
        <p className="index-num mt-5">{String(index + 1).padStart(2, "0")}</p>
        <h3 className="mt-2 font-serif text-3xl leading-tight transition-colors group-hover:text-blue">{item.title}</h3>
        <p className="mt-2 text-sm text-muted">
          {item.place} · {item.meta}
        </p>
        <p className="mt-1 text-sm">{item.price}</p>
      </Link>
    </li>
  );
}

/**
 * Experiences as a continuous marquee, right to left. The list is rendered
 * twice and the track is translated by exactly one copy (-50%) with CSS
 * keyframes, so the loop never jumps. Paused on hover and while a card has
 * keyboard focus. Under reduced motion: no animation, no copy, manual scroll.
 */
export function ExperienceStrip({ items, label }: { items: StripItem[]; label: string }) {
  const track = useRef<HTMLDivElement>(null);
  const firstCopy = useRef<HTMLUListElement>(null);

  // Duration = width of one copy / speed, so the pace is the same on every screen.
  useEffect(() => {
    const el = firstCopy.current;
    const tr = track.current;
    if (!el || !tr) return;
    const update = () => tr.style.setProperty("--marquee-duration", `${Math.max(20, el.offsetWidth / SPEED)}s`);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="marquee" role="region" aria-label={label}>
      <div ref={track} className="marquee-track">
        <ul ref={firstCopy} className="marquee-group">
          {items.map((item, i) => (
            <Card key={item.slug} item={item} index={i} />
          ))}
        </ul>
        {/* Copy for the seamless loop: hidden from assistive technologies and from focus. */}
        <ul className="marquee-group marquee-clone" aria-hidden="true" inert>
          {items.map((item, i) => (
            <Card key={`${item.slug}-clone`} item={item} index={i} hidden />
          ))}
        </ul>
      </div>
    </div>
  );
}
