"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent, type TransitionEvent } from "react";
import { preload } from "react-dom";
import { DoorFrameSvg, DoorLeafSvg } from "./DoorArt";
import { DoorVines, FallingPetals, FRAME, VINE_IMAGES } from "./DoorJasmine";

/**
 * Runs before first paint (inline, first thing in <body>): flags <html> when
 * the intro should play, i.e. on every full page load (first visit and
 * reload), unless the visitor prefers reduced motion. CSS shows `.door-intro`
 * only under that flag, so there is no flash and nothing appears without JS.
 */
export const INTRO_BOOT_SCRIPT = `try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.setAttribute("data-intro","1")}}catch(e){}`;

/** The door stays still this long once the scene has faded in, then opens by itself. */
const HOLD_MS = 1000;
const SCENE_FADE_MS = 500;
/** ...provided the page has finished loading its scripts: no long task for this long. */
const QUIET_MS = 300;
/** On a very slow device, open anyway after this long (from the first paint). */
const MAX_WAIT_MS = 6000;

type Phase = "idle" | "closed" | "opening" | "skipping" | "done";
type Labels = { enter: string; hint: string; skip: string; brand: string };

/**
 * The blue door in front of the page, on a whitewashed wall climbed by two
 * jasmines. The page is already rendered underneath and shows through the
 * doorway; the door is only an overlay.
 *
 * Opening is pure CSS (see `.door-intro` in globals.css), transform and
 * opacity only: the leaves swing inwards, a warm light crosses the doorway,
 * then the whole scene fades while the page settles from scale 1.04 to 1.
 * The overlay leaves the DOM on its own `transitionend`.
 */
export function DoorIntro({ labels }: { labels: Labels }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const doorButton = useRef<HTMLButtonElement>(null);
  const skipButton = useRef<HTMLButtonElement>(null);
  VINE_IMAGES.forEach((src) => preload(src, { as: "image", fetchPriority: "high" }));

  // Activate only if the boot script decided the intro should play.
  useEffect(() => {
    if (document.documentElement.getAttribute("data-intro") !== "1") {
      setPhase("done");
      return;
    }
    // The page's settle-in zoom is centred on what is on screen (the browser may have restored a scroll position).
    const main = document.getElementById("main");
    if (main) main.style.transformOrigin = `50% ${Math.round(window.scrollY + window.innerHeight * 0.42)}px`;
    setPhase("closed");
  }, []);

  const leave = useCallback(
    (next: "opening" | "skipping") => {
      if (phase !== "closed") return;
      // Starts the page's settle-in zoom (CSS keyed on this attribute).
      document.documentElement.setAttribute("data-intro", next);
      setPhase(next);
    },
    [phase],
  );
  const open = useCallback(() => leave("opening"), [leave]);
  const skip = useCallback(() => leave("skipping"), [leave]);

  // Focus the door once it is enabled, so Enter / Space open it; then open by itself after a still moment.
  useEffect(() => {
    if (phase !== "closed") return;
    doorButton.current?.focus({ preventScroll: true });
    // Counted from the first paint (the scene fades in from there), not from hydration. On a slow
    // device the page may still be hydrating by then: wait for a quiet main thread (no long task
    // for QUIET_MS), so that nothing interrupts the animation, up to MAX_WAIT_MS.
    const paint = performance.getEntriesByType("paint").find((e) => e.name === "first-paint")?.startTime ?? 0;
    const earliest = paint + SCENE_FADE_MS + HOLD_MS;
    const latest = paint + MAX_WAIT_MS;
    let busyUntil = 0;
    let observer: PerformanceObserver | undefined;
    if (PerformanceObserver.supportedEntryTypes?.includes("longtask")) {
      observer = new PerformanceObserver((list) => list.getEntries().forEach((e) => (busyUntil = Math.max(busyUntil, e.startTime + e.duration))));
      observer.observe({ type: "longtask", buffered: true });
    }
    let timer = 0;
    const check = () => {
      const now = performance.now();
      if (now >= latest || (now >= earliest && now - busyUntil >= QUIET_MS)) open();
      else timer = window.setTimeout(check, Math.max(60, earliest - now));
    };
    // First check after the observer has delivered its buffered entries.
    timer = window.setTimeout(check, Math.max(120, earliest - performance.now()));
    return () => {
      window.clearTimeout(timer);
      observer?.disconnect();
    };
  }, [phase, open]);

  /** The overlay's own fade has ended: hand the page back. */
  const onTransitionEnd = (e: TransitionEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || e.propertyName !== "opacity") return;
    document.documentElement.removeAttribute("data-intro");
    document.getElementById("main")?.style.removeProperty("transform-origin");
    document.getElementById("main")?.focus({ preventScroll: true });
    setPhase("done");
  };

  // Scrolling, swiping or pressing a navigation key also opens the door.
  useEffect(() => {
    if (phase !== "closed") return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > 4) open();
    };
    let touchY: number | null = null;
    const onTouchStart = (e: TouchEvent) => (touchY = e.touches[0]?.clientY ?? null);
    const onTouchMove = (e: TouchEvent) => {
      if (touchY !== null && Math.abs((e.touches[0]?.clientY ?? touchY) - touchY) > 24) open();
    };
    const onKey = (e: KeyboardEvent) => {
      // Modal: Tab cycles between the door and the skip button. (No `inert` on
      // the page: toggling it restyles the whole document, a long task.)
      if (e.key === "Tab") {
        e.preventDefault();
        const next = document.activeElement === doorButton.current ? skipButton.current : doorButton.current;
        next?.focus();
      } else if (e.key === "Escape") skip();
      else if (["ArrowDown", "PageDown", " "].includes(e.key) && document.activeElement !== doorButton.current) open();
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

  // A click anywhere on the wall opens the door too.
  const onWallClick = (e: MouseEvent<HTMLDivElement>) => {
    if (!skipButton.current?.contains(e.target as Node)) open();
  };

  if (phase === "done") return null;

  // Doorway inside the frame (in % of the door unit), and the wall's cut-out, half-way into the frame's band.
  const hole = { left: (24 / FRAME.w) * 100, top: (24 / FRAME.h) * 100, w: (400 / FRAME.w) * 100, h: (640 / FRAME.h) * 100 };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={labels.brand}
      className="door-intro fixed inset-0 z-[100] overflow-hidden"
      data-phase={phase}
      onTransitionEnd={onTransitionEnd}
      onClick={onWallClick}
    >
      <div className="relative flex h-full w-full items-center justify-center">
        <div className="door-unit relative">
          {/* Whitewashed wall, cut out around the doorway so the page shows through it. */}
          <div aria-hidden className="door-wall pointer-events-none absolute" />
          {/* Floor of the terrace, in front of the wall's foot. */}
          <div aria-hidden className="door-floor pointer-events-none absolute" />

          <div
            className="absolute overflow-hidden rounded-t-full"
            style={{ left: `${hole.left}%`, top: `${hole.top}%`, width: `${hole.w}%`, height: `${hole.h}%`, perspective: "1600px" }}
          >
            {/* Warm light pouring through the doorway as it opens. */}
            <div aria-hidden className="door-glow pointer-events-none absolute left-1/2 top-[62%] aspect-square w-[240%]" />
            <button
              ref={doorButton}
              type="button"
              onClick={open}
              disabled={phase !== "closed"}
              aria-label={labels.enter}
              className="absolute inset-0 cursor-pointer rounded-t-full focus-visible:outline-offset-8"
              style={{ transformStyle: "preserve-3d" }}
            >
              <span className="door-leaf door-leaf-left absolute left-0 top-0 block h-full w-1/2">
                <DoorLeafSvg side="left" idPrefix="intro" />
              </span>
              <span className="door-leaf door-leaf-right absolute right-0 top-0 block h-full w-1/2">
                <DoorLeafSvg side="right" idPrefix="intro" />
              </span>
            </button>
          </div>
          <div className="pointer-events-none absolute inset-0">
            <DoorFrameSvg idPrefix="intro" />
          </div>
          {/* Doorstep. */}
          <div className="pointer-events-none absolute -bottom-[0.6cqw] left-[-4%] h-[1.6%] w-[108%] bg-plaster shadow-[0_1px_0_var(--color-rule)]" />
          <div className="door-scene-in">
            <DoorVines />
          </div>
        </div>

        <div className="door-scene-in pointer-events-none absolute inset-0">
          <FallingPetals />
        </div>

        <p className="pointer-events-none absolute left-5 top-6 whitespace-nowrap font-serif text-lg text-blue-deep md:left-8 md:top-7 md:text-2xl">
          {labels.brand}
        </p>
        <p
          aria-live="polite"
          className="door-hint pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-1.5 text-sm text-ink md:bottom-7"
        >
          {labels.hint}
        </p>
      </div>

      <button
        ref={skipButton}
        type="button"
        onClick={skip}
        disabled={phase !== "closed"}
        className="btn btn-outline btn-sm absolute right-5 top-5 z-10 bg-chaux md:right-8 md:top-7"
      >
        {labels.skip}
      </button>
    </div>
  );
}
