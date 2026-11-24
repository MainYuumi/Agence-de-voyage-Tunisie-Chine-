"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LazyMotion, domAnimation, m, useAnimationControls } from "framer-motion";
import { Bougainvillea } from "./Bougainvillea";
import { DOUBLE_DOOR, DoorFrameSvg, DoorLeafSvg } from "./DoorArt";

export const INTRO_STORAGE_KEY = "js-door-opened";

/**
 * Runs before first paint (inline in the page): flags <html> when the intro
 * should play. CSS shows `.door-intro` only under that flag, so there is no
 * flash, and nothing appears without JavaScript or under reduced motion.
 */
export const INTRO_BOOT_SCRIPT = `try{if(!sessionStorage.getItem("${INTRO_STORAGE_KEY}")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.setAttribute("data-intro","1")}}catch(e){}`;

const FRAME_W = DOUBLE_DOOR.width + 48;
const FRAME_H = DOUBLE_DOOR.height + 24;
const EASE_DOOR = [0.65, 0, 0.25, 1] as const;

type Labels = { enter: string; hint: string; skip: string; brand: string };

export function DoorIntro({ labels }: { labels: Labels }) {
  const [phase, setPhase] = useState<"idle" | "closed" | "opening" | "done">("idle");
  const leftLeaf = useAnimationControls();
  const rightLeaf = useAnimationControls();
  const scene = useAnimationControls();
  const doorButton = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLDivElement>(null);

  /**
   * Makes everything beside the intro inert (header, footer, the rest of
   * <main>). The intro itself lives inside <main>, so <main> cannot be inert.
   */
  const setPageInert = useCallback((inert: boolean) => {
    const intro = root.current;
    const main = document.getElementById("main");
    const targets = [
      ...Array.from(document.querySelectorAll<HTMLElement>("body > header, body > footer")),
      ...Array.from(main?.children ?? []).filter((el) => el !== intro),
    ];
    for (const el of targets) {
      if (inert) el.setAttribute("inert", "");
      else el.removeAttribute("inert");
    }
  }, []);

  const finish = useCallback(() => {
    document.documentElement.removeAttribute("data-intro");
    document.body.style.overflow = "";
    setPageInert(false);
    setPhase("done");
  }, [setPageInert]);

  // Activate only if the boot script decided the intro should play.
  useEffect(() => {
    if (document.documentElement.getAttribute("data-intro") !== "1") {
      setPhase("done");
      return;
    }
    setPhase("closed");
    document.body.style.overflow = "hidden";
    setPageInert(true);
  }, [setPageInert]);

  // Focus the door once it is enabled, so Enter / Space open it.
  useEffect(() => {
    if (phase === "closed") doorButton.current?.focus({ preventScroll: true });
  }, [phase]);

  const open = useCallback(async () => {
    if (phase !== "closed") return;
    setPhase("opening");
    try {
      sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
    } catch {
      /* storage unavailable: the intro will simply play again */
    }
    await Promise.all([
      leftLeaf.start({ rotateY: -108, transition: { duration: 1.5, ease: EASE_DOOR } }),
      rightLeaf.start({ rotateY: 108, transition: { duration: 1.5, ease: EASE_DOOR, delay: 0.08 } }),
      scene.start({ scale: 1.08, transition: { duration: 1.5, ease: EASE_DOOR } }),
    ]);
    await scene.start({ scale: 1.6, opacity: 0, transition: { duration: 0.7, ease: [0.4, 0, 1, 1] } });
    finish();
  }, [phase, leftLeaf, rightLeaf, scene, finish]);

  const skip = useCallback(async () => {
    try {
      sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
    } catch {
      /* ignore */
    }
    await scene.start({ opacity: 0, transition: { duration: 0.3 } });
    finish();
  }, [scene, finish]);

  // Scrolling, swiping or pressing a navigation key also opens the door.
  useEffect(() => {
    if (phase !== "closed") return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > 4) void open();
    };
    let touchY: number | null = null;
    const onTouchStart = (e: TouchEvent) => (touchY = e.touches[0]?.clientY ?? null);
    const onTouchMove = (e: TouchEvent) => {
      if (touchY !== null && Math.abs((e.touches[0]?.clientY ?? touchY) - touchY) > 24) void open();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") void skip();
      else if (["ArrowDown", "PageDown", " "].includes(e.key) && document.activeElement !== doorButton.current) void open();
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKey);
    };
  }, [phase, open, skip]);

  if (phase === "done") return null;

  return (
    <LazyMotion features={domAnimation} strict>
      <div ref={root} className="door-intro fixed inset-0 z-[100] overflow-hidden" data-phase={phase}>
        <m.div animate={scene} className="relative flex h-full w-full items-center justify-center will-change-transform">
          {/* The door unit. The hole's box-shadow paints the whitewashed wall around the arch. */}
          <div className="relative" style={{ height: "min(82svh, 138vw)", aspectRatio: `${FRAME_W} / ${FRAME_H}` }}>
            <div
              className="absolute rounded-t-full shadow-[0_0_0_200vmax_var(--color-chaux)]"
              style={{
                left: `${(24 / FRAME_W) * 100}%`,
                top: `${(24 / FRAME_H) * 100}%`,
                width: `${(DOUBLE_DOOR.width / FRAME_W) * 100}%`,
                height: `${(DOUBLE_DOOR.height / FRAME_H) * 100}%`,
                perspective: "1800px",
              }}
            >
              <button
                ref={doorButton}
                type="button"
                onClick={() => void open()}
                disabled={phase !== "closed"}
                aria-label={labels.enter}
                className="absolute inset-0 cursor-pointer rounded-t-full focus-visible:outline-offset-8"
                style={{ transformStyle: "preserve-3d" }}
              >
                <m.span
                  animate={leftLeaf}
                  initial={{ rotateY: 0 }}
                  className="absolute left-0 top-0 block h-full w-1/2 will-change-transform"
                  style={{ transformOrigin: "0% 50%" }}
                >
                  <DoorLeafSvg side="left" idPrefix="intro" />
                </m.span>
                <m.span
                  animate={rightLeaf}
                  initial={{ rotateY: 0 }}
                  className="absolute right-0 top-0 block h-full w-1/2 will-change-transform"
                  style={{ transformOrigin: "100% 50%" }}
                >
                  <DoorLeafSvg side="right" idPrefix="intro" />
                </m.span>
              </button>
            </div>
            <div className="pointer-events-none absolute inset-0">
              <DoorFrameSvg idPrefix="intro" />
            </div>
            {/* Doorstep. */}
            <div className="pointer-events-none absolute -bottom-3 left-[-4%] h-3 w-[108%] bg-plaster shadow-[0_1px_0_var(--color-rule)]" />
            <Bougainvillea className="pointer-events-none absolute -left-[38%] -top-[14%] w-[80%]" seed={11} density={16} />
            <Bougainvillea className="pointer-events-none absolute -right-[30%] top-[-6%] w-[52%]" seed={23} density={9} flip />
          </div>

          <p className="pointer-events-none absolute left-1/2 top-6 -translate-x-1/2 whitespace-nowrap font-serif text-xl text-blue-deep md:top-8 md:text-2xl">
            {labels.brand}
          </p>
          <p
            aria-live="polite"
            className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-sm text-muted md:bottom-8"
          >
            {labels.hint}
          </p>
        </m.div>

        <button
          type="button"
          onClick={() => void skip()}
          className="btn btn-outline btn-sm absolute right-5 top-5 z-10 bg-chaux md:right-8 md:top-7"
        >
          {labels.skip}
        </button>
      </div>
    </LazyMotion>
  );
}
