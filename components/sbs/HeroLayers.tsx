"use client";

import Image from "next/image";
import { useRef, type PointerEvent, type ReactNode } from "react";
import { LazyMotion, domAnimation, m, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { Jasmine, Machmoum } from "./Jasmine";
import { TILE_BACKGROUND } from "./tileBackground";

type Props = {
  photo: { src: string; alt: string };
  caption: string;
  children: ReactNode;
};

/**
 * Home hero in three layers: the sea and sky seen through an arched window
 * (back), the whitewashed wall (middle, static), jasmine (front). Layers
 * follow the pointer and the scroll at different depths. Transforms only.
 */
export function HeroLayers({ photo, caption, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  // Pointer position in [-1, 1], smoothed.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 60, damping: 18, mass: 0.6 });
  const sy = useSpring(py, { stiffness: 60, damping: 18, mass: 0.6 });

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const k = reduce ? 0 : 1;

  // Back layer (photo) moves against the pointer; front layer (flowers) with it, further.
  const photoX = useTransform(sx, (v) => v * -14 * k);
  const photoY = useTransform(() => (sy.get() * -10 + scrollYProgress.get() * 120) * k);
  const flowersX = useTransform(sx, (v) => v * 26 * k);
  const flowersY = useTransform(() => (sy.get() * 18 - scrollYProgress.get() * 160) * k);
  const flowers2X = useTransform(sx, (v) => v * 14 * k);
  const flowers2Y = useTransform(() => (sy.get() * 10 - scrollYProgress.get() * 80) * k);
  const textY = useTransform(scrollYProgress, (s) => s * -40 * k);

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set(((e.clientX - r.left) / r.width) * 2 - 1);
    py.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };

  return (
    <LazyMotion features={domAnimation} strict>
      <section
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={() => {
          px.set(0);
          py.set(0);
        }}
        className="intro-stage relative overflow-hidden lg:h-[calc(100svh-5rem)] lg:min-h-[640px]"
      >
        <div className="container-x relative grid h-full gap-10 pb-16 pt-6 lg:grid-cols-12 lg:items-center lg:pb-0 lg:pt-0">
          {/* Arched window: back layer, with its tile frame on the wall. */}
          <div className="relative order-2 mx-auto w-full max-w-[24rem] sm:max-w-[30rem] lg:order-2 lg:col-span-6 lg:col-start-7 lg:mx-0 lg:max-w-none lg:self-end">
            <div
              className="relative rounded-t-full p-[10px] md:p-[14px]"
              style={{ backgroundImage: TILE_BACKGROUND, backgroundSize: "28px 28px" }}
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-sky lg:aspect-auto lg:h-[calc(100svh-5rem-7rem)] lg:max-h-[860px]">
                <m.div className="absolute inset-[-6%] will-change-transform" style={{ x: photoX, y: photoY }}>
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    priority
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    className="object-cover object-[60%_50%]"
                  />
                </m.div>
                {/* Shade of the wall's thickness along the arch. */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 rounded-t-full shadow-[inset_0_18px_24px_-12px_rgba(11,61,110,0.35)]"
                />
              </div>
            </div>
            {/* A machmoum set down on the sill, leaning against the tiles. */}
            <Machmoum className="pointer-events-none absolute -left-5 bottom-8 w-11 -rotate-[14deg] md:-left-7 md:w-14" />
            <p className="caption mt-3 text-right">{caption}</p>

            {/* Front layer: jasmine over the top of the arch. */}
            <m.div
              aria-hidden
              className="pointer-events-none absolute -right-[18%] -top-[10%] w-[78%] will-change-transform"
              style={{ x: flowersX, y: flowersY }}
            >
              <Jasmine seed={5} sprays={10} flip className="w-full" />
            </m.div>
            <m.div
              aria-hidden
              className="pointer-events-none absolute -left-[20%] top-[30%] hidden w-[38%] will-change-transform lg:block"
              style={{ x: flowers2X, y: flowers2Y }}
            >
              <Jasmine seed={31} sprays={5} className="w-full" />
            </m.div>
          </div>

          <m.div className="relative z-10 order-1 pt-6 lg:col-span-6 lg:pr-8 lg:pt-0" style={{ y: textY }}>
            {children}
          </m.div>
        </div>
      </section>
    </LazyMotion>
  );
}
