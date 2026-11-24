"use client";

import { useCallback, useEffect, useRef, useState, type TransitionEvent } from "react";
import { Jasmine } from "./Jasmine";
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

type Phase = "idle" | "closed" | "opening" | "skipping" | "done";
type Labels = { enter: string; hint: string; skip: string; brand: string };

/**
 * The blue door in front of the home page. The page is already rendered (and
 * its hero image preloaded) underneath; the door is only an overlay.
 *
 * Opening is pure CSS (see `.door-intro` in globals.css), transform and
 * opacity only: the leaves swing open, a warm light blooms in the doorway and
 * fades, the overlay fades out while the page settles from scale 1.04 to 1.
 * The overlay leaves the DOM on its own `transitionend`.
 */
export function DoorIntro({ labels }: { labels: Labels }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const doorButton = useRef<HTMLButtonElement>(null);
  const skipButton = useRef<HTMLButtonElement>(null);

  // Activate only if the boot script decided the intro should play.
  useEffect(() => {
    if (document.documentElement.getAttribute("data-intro") !== "1") {
      setPhase("done");
      return;
    }
    setPhase("closed");
    document.body.style.overflow = "hidden";
  }, []);

  // Focus the door once it is enabled, so Enter / Space open it.
  useEffect(() => {
    if (phase === "closed") doorButton.current?.focus({ preventScroll: true });
  }, [phase]);

  const leave = useCallback(
    (next: "opening" | "skipping") => {
      if (phase !== "closed") return;
      try {
        sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
      } catch {
        /* storage unavailable: the intro will simply play again */
      }
      // Starts the page's settle-in zoom (CSS keyed on this attribute).
      document.documentElement.setAttribute("data-intro", next);
      setPhase(next);
    },
    [phase],
  );

  const open = useCallback(() => leave("opening"), [leave]);
  const skip = useCallback(() => leave("skipping"), [leave]);

  /** The overlay's own fade has ended: hand the page back. */
  const onTransitionEnd = (e: TransitionEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || e.propertyName !== "opacity") return;
    document.documentElement.removeAttribute("data-intro");
    document.body.style.overflow = "";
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

  if (phase === "done") return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={labels.brand}
      className="door-intro fixed inset-0 z-[100] overflow-hidden"
      data-phase={phase}
      onTransitionEnd={onTransitionEnd}
    >
      <div className="relative flex h-full w-full items-center justify-center">
        {/* The door unit. The hole's box-shadow paints the whitewashed wall around the arch. */}
        <div
          className="relative"
          style={{
            height: "min(82svh, 138vw)",
            aspectRatio: `${FRAME_W} / ${FRAME_H}`,
          }}
        >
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
          <div className="pointer-events-none absolute -bottom-3 left-[-4%] h-3 w-[108%] bg-plaster shadow-[0_1px_0_var(--color-rule)]" />
          <Jasmine className="pointer-events-none absolute -left-[34%] -top-[12%] w-[74%]" seed={11} sprays={9} />
          <Jasmine className="pointer-events-none absolute -right-[28%] top-[-4%] w-[50%]" seed={23} sprays={6} flip />
          {/* Warm light pouring through the opening doorway. */}
          <div aria-hidden className="door-glow pointer-events-none absolute left-1/2 top-[55%] aspect-square w-[260%]" />
        </div>

        <p className="pointer-events-none absolute left-5 top-6 whitespace-nowrap font-serif text-lg text-blue-deep md:left-1/2 md:top-8 md:-translate-x-1/2 md:text-2xl">
          {labels.brand}
        </p>
        <p aria-live="polite" className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-sm text-muted md:bottom-8">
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
