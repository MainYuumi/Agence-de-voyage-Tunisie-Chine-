"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent, type TransitionEvent } from "react";
import { DoorFrameSvg, DoorLeafSvg } from "./DoorArt";
import { DoorVinesImage, FallingPetals, FRAME } from "./DoorPetals";

/** sessionStorage key: the door plays once per session, on the first arrival only. */
const SEEN_KEY = "door-seen";

/**
 * Runs before first paint (inline, first thing in <body>): flags <html> when the intro should play, i.e. on the first
 * page loaded in a browser session (not on later loads or navigations), unless the visitor prefers reduced motion.
 * CSS shows `.door-intro` only under that flag, so there is no flash and nothing appears without JS.
 */
export const INTRO_BOOT_SCRIPT = `try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&!sessionStorage.getItem("${SEEN_KEY}")){sessionStorage.setItem("${SEEN_KEY}","1");document.documentElement.setAttribute("data-intro","1")}}catch(e){}`;

/** The door stays still this long once it is on screen, then opens by itself. */
const HOLD_MS = 1000;
/** ...provided the page has finished its work: no long task for this long. */
const QUIET_MS = 300;
/** On a slow device, open anyway after this long once the page is there. */
const MAX_WAIT_MS = 2500;
/** The vines fade in over the first half-second. */
const SCENE_FADE_MS = 500;

type Phase = "idle" | "closed" | "opening" | "skipping" | "done";
type Labels = { enter: string; hint: string; skip: string; brand: string };

/**
 * The blue door in front of the page, on a whitewashed wall climbed by two jasmines. It plays once per browser session
 * (first arrival, boot script) and never on an internal navigation: no link is intercepted, no route is pushed here, and
 * « Passer » only closes the door.
 *
 * Opening is pure CSS (see `.door-intro` in globals.css), transform and opacity only: the leaves swing inwards, a warm
 * light crosses the doorway, then the whole scene fades while the page settles from scale 1.04 to 1.
 * The overlay stays in the DOM, hidden (`display: none`), once it is done.
 */
export function DoorIntro({ labels }: { labels: Labels }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const shownAt = useRef(0);
  const doorButton = useRef<HTMLButtonElement>(null);
  const skipButton = useRef<HTMLButtonElement>(null);

  // Full load: activate only if the boot script decided the intro should play.
  useEffect(() => {
    if (document.documentElement.getAttribute("data-intro") !== "1") {
      setPhase("done");
      return;
    }
    shownAt.current = performance.getEntriesByType("paint").find((e) => e.name === "first-paint")?.startTime ?? 0;
    setPhase("closed");
  }, []);

  const leave = useCallback(
    (next: "opening" | "skipping") => {
      if (phase !== "closed") return;
      // Centre the settle-in zoom on what is on screen (a restored scroll position, or the top of a new page).
      const main = document.getElementById("main");
      if (main) main.style.transformOrigin = `50% ${Math.round(window.scrollY + window.innerHeight * 0.42)}px`;
      // Starts the page's settle-in zoom (CSS keyed on this attribute).
      document.documentElement.setAttribute("data-intro", next);
      setPhase(next);
    },
    [phase],
  );
  const open = useCallback(() => leave("opening"), [leave]);
  const skip = useCallback(() => leave("skipping"), [leave]);

  // Focus the door once it is enabled, so Enter / Space open it.
  useEffect(() => {
    if (phase === "closed") doorButton.current?.focus({ preventScroll: true });
  }, [phase]);

  // Then open by itself after a still moment, once the main thread is quiet (or after MAX_WAIT_MS at the latest).
  useEffect(() => {
    if (phase !== "closed") return;
    const earliest = shownAt.current + SCENE_FADE_MS + HOLD_MS;
    const latest = shownAt.current + MAX_WAIT_MS;
    let busyUntil = 0;
    let observer: PerformanceObserver | undefined;
    if (PerformanceObserver.supportedEntryTypes?.includes("longtask")) {
      observer = new PerformanceObserver((list) => list.getEntries().forEach((e) => (busyUntil = Math.max(busyUntil, e.startTime + e.duration))));
      observer.observe({ type: "longtask", buffered: true });
    }
    let timer = 0;
    const check = () => {
      const now = performance.now();
      if (now >= latest || (now >= earliest && now - busyUntil >= QUIET_MS)) leave("opening");
      else timer = window.setTimeout(check, Math.max(60, earliest - now));
    };
    // First check after the observer has delivered its buffered entries.
    timer = window.setTimeout(check, Math.max(120, earliest - performance.now()));
    return () => {
      window.clearTimeout(timer);
      observer?.disconnect();
    };
  }, [phase, leave]);

  /** The overlay's own fade has ended: hand the page back. */
  const onTransitionEnd = (e: TransitionEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || e.propertyName !== "opacity" || (phase !== "opening" && phase !== "skipping")) return;
    document.documentElement.removeAttribute("data-intro");
    const main = document.getElementById("main");
    main?.style.removeProperty("transform-origin");
    main?.focus({ preventScroll: true });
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

  // Doorway inside the frame (in % of the door unit).
  const hole = { left: (24 / FRAME.w) * 100, top: (24 / FRAME.h) * 100, w: (400 / FRAME.w) * 100, h: (640 / FRAME.h) * 100 };
  const interactive = phase === "closed";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={labels.brand}
      aria-hidden={phase === "done" || undefined}
      inert={phase === "done" || undefined}
      className="door-intro fixed inset-0 z-[100] overflow-hidden"
      data-phase={phase}
      data-mode="load"
      onTransitionEnd={onTransitionEnd}
      onClick={onWallClick}
    >
      <div className="relative flex h-full w-full items-center justify-center">
        <div className="door-unit relative">
          {/* Doorway: the leaves swing inwards behind the wall, which hides whatever passes the frame (no rounded clip on 3D content: costly to composite). */}
          <div
            className="absolute"
            style={{ left: `${hole.left}%`, top: `${hole.top}%`, width: `${hole.w}%`, height: `${hole.h}%`, perspective: "1600px" }}
          >
            {/* Warm light pouring through the doorway as it opens. */}
            <div aria-hidden className="door-glow pointer-events-none absolute left-1/2 top-[62%] aspect-square w-[240%]" />
            <button
              ref={doorButton}
              type="button"
              onClick={open}
              disabled={!interactive}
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
          {/* Whitewashed wall, cut out around the doorway so the page shows through it. */}
          <div aria-hidden className="door-wall pointer-events-none absolute" />
          {/* Floor of the terrace, in front of the wall's foot. */}
          <div aria-hidden className="door-floor pointer-events-none absolute" />

          <div className="pointer-events-none absolute inset-0">
            <DoorFrameSvg idPrefix="intro" />
          </div>
          {/* Keyboard focus on the door, drawn above the wall (the button itself sits behind it). */}
          <span
            aria-hidden
            className="door-focus pointer-events-none absolute rounded-t-full"
            style={{ left: `${hole.left}%`, top: `${hole.top}%`, width: `${hole.w}%`, height: `${hole.h}%` }}
          />
          {/* Doorstep. */}
          <div className="pointer-events-none absolute -bottom-[0.6cqw] left-[-4%] h-[1.6%] w-[108%] bg-plaster shadow-[0_1px_0_var(--color-rule)]" />
          <div className="door-scene-in">
            <DoorVinesImage />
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
        disabled={!interactive}
        className="btn btn-outline btn-sm absolute right-5 top-5 z-10 bg-chaux md:right-8 md:top-7"
      >
        {labels.skip}
      </button>
    </div>
  );
}
