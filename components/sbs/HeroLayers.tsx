"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import { JasmineWreath } from "./JasminePhotos";

type Props = {
  photo: { src: string; alt: string };
  caption: string;
  children: ReactNode;
};

/**
 * Home hero in three layers: the sea and sky seen through an arched window
 * (back), the whitewashed wall (middle, static), the jasmine garland on the
 * frame (front). Layers follow the pointer (and the photo the scroll) at
 * different depths. Transforms only, written straight to the elements from
 * one animation frame loop that only runs while something is moving (no
 * animation library: it was 50 kB of script on the page that matters most).
 */
export function HeroLayers({ photo, caption, children }: Props) {
  const section = useRef<HTMLElement>(null);
  const photoLayer = useRef<HTMLDivElement>(null);
  const flowersLayer = useRef<HTMLDivElement>(null);
  const textLayer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = section.current;
    // No parallax on a phone (no mouse; a scroll handler reading layout costs frames).
    if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(max-width: 767px)").matches) return;

    // Pointer position in [-1, 1]: where it is (target) and where the layers are (smoothed).
    const target = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let raf = 0;

    const draw = () => {
      raf = 0;
      // Ease towards the pointer (about the old spring: settles in under a second).
      now.x += (target.x - now.x) * 0.12;
      now.y += (target.y - now.y) * 0.12;
      const r = root.getBoundingClientRect();
      const scroll = Math.min(1, Math.max(0, -r.top / r.height));
      if (photoLayer.current) photoLayer.current.style.transform = `translate3d(${now.x * -14}px, ${now.y * -10 + scroll * 120}px, 0)`;
      if (flowersLayer.current) flowersLayer.current.style.transform = `translate3d(${now.x * 5}px, ${now.y * 4}px, 0)`;
      if (textLayer.current) textLayer.current.style.transform = `translate3d(0, ${scroll * -40}px, 0)`;
      if (Math.abs(target.x - now.x) > 0.001 || Math.abs(target.y - now.y) > 0.001) raf = requestAnimationFrame(draw);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = root.getBoundingClientRect();
      target.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      target.y = ((e.clientY - r.top) / r.height) * 2 - 1;
      schedule();
    };
    const onLeave = () => {
      target.x = 0;
      target.y = 0;
      schedule();
    };

    root.addEventListener("pointermove", onMove, { passive: true });
    root.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", schedule);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      ref={section}
      className="relative overflow-hidden lg:h-[calc(100svh-5rem)] lg:min-h-[640px]"
    >
      <div className="container-x relative grid h-full gap-10 pb-16 pt-6 lg:grid-cols-12 lg:items-center lg:pb-0 lg:pt-0">
        {/* Arched window: back layer, outlined by a thin blue line and wreathed in jasmine. */}
        <div className="relative order-2 mx-auto w-full max-w-[min(17.5rem,76vw)] sm:max-w-[26rem] lg:order-2 lg:col-span-6 lg:col-start-7 lg:mx-0 lg:max-w-none lg:self-end lg:px-[6%]">
          <div className="relative rounded-t-full border-[1.5px] border-blue p-[6px] md:p-[8px]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-sky lg:aspect-auto lg:h-[calc(100svh-5rem-11rem)] lg:max-h-[800px]">
              <div ref={photoLayer} className="absolute inset-[-6%] will-change-transform">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  priority
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover object-[60%_50%]"
                />
              </div>
              {/* Shade of the wall's thickness along the arch. */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-t-full shadow-[inset_0_18px_24px_-12px_rgba(11,61,110,0.35)]"
              />
            </div>
            {/* Front layer: the garland follows the arch; it moves a little with the pointer. */}
            <div ref={flowersLayer} className="absolute inset-0 will-change-transform">
              <JasmineWreath loading="eager" />
            </div>
          </div>
          <p className="caption mt-12 text-right md:mt-14">{caption}</p>
        </div>

        <div ref={textLayer} className="relative z-10 order-1 pt-6 lg:col-span-6 lg:pr-8 lg:pt-0">
          {children}
        </div>
      </div>
    </section>
  );
}
