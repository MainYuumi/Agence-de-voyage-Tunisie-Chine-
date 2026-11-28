"use client";

import Image from "next/image";
import { useRef, type PointerEvent, type ReactNode } from "react";
import { LazyMotion, domAnimation, m, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { Decor, JasmineWreath } from "./JasminePhotos";

type Props = {
  photo: { src: string; alt: string };
  caption: string;
  children: ReactNode;
};

/**
 * Home hero in three layers: the sea and sky seen through an arched window
 * (back), the whitewashed wall (middle, static), the jasmine garland on the
 * frame (front). Layers follow the pointer (and the photo the scroll) at
 * different depths. Transforms only.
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
  // The garland stays on the frame: only a slight drift, enough to read as a nearer layer.
  const flowersX = useTransform(sx, (v) => v * 5 * k);
  const flowersY = useTransform(sy, (v) => v * 4 * k);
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
          {/* Arched window: back layer, outlined by a thin blue line and wreathed in jasmine. */}
          <div className="relative order-2 mx-auto w-full max-w-[min(17.5rem,76vw)] sm:max-w-[26rem] lg:order-2 lg:col-span-6 lg:col-start-7 lg:mx-0 lg:max-w-none lg:self-end lg:px-[6%]">
            <div className="relative rounded-t-full border-[1.5px] border-blue p-[6px] md:p-[8px]">
              <div className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-sky lg:aspect-auto lg:h-[calc(100svh-5rem-11rem)] lg:max-h-[800px]">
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
              {/* Front layer: the garland follows the arch; it moves a little with the pointer. */}
              <m.div className="absolute inset-0 will-change-transform" style={{ x: flowersX, y: flowersY }}>
                <JasmineWreath loading="eager" />
              </m.div>
              {/* A large machmoum set down at the foot of the window, over the frame. */}
              <div aria-hidden className="decor-shadow pointer-events-none absolute -bottom-[9%] -left-[9%] w-[27%] -rotate-[16deg] lg:-left-[12%] lg:w-[24%]">
                <Decor name="machmoum-1" loading="eager" className="block w-full" />
              </div>
            </div>
            <p className="caption mt-12 text-right md:mt-14">{caption}</p>
          </div>

          <m.div className="relative z-10 order-1 pt-6 lg:col-span-6 lg:pr-8 lg:pt-0" style={{ y: textY }}>
            {children}
          </m.div>
        </div>
      </section>
    </LazyMotion>
  );
}
