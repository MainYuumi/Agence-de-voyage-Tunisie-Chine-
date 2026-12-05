"use client";

import { useCallback, useEffect, useRef, useState, type AnimationEvent, type MouseEvent, type TransitionEvent } from "react";
import { preload } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import type { PrefetchOptions } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { DoorFrameSvg, DoorLeafSvg } from "./DoorArt";
import { DoorVines, FallingPetals, FRAME, VINE_IMAGES } from "./DoorJasmine";

/**
 * Runs before first paint (inline, first thing in <body>): flags <html> when
 * the intro should play, i.e. on every full page load (first visit and
 * reload), unless the visitor prefers reduced motion. CSS shows `.door-intro`
 * only under that flag, so there is no flash and nothing appears without JS.
 */
export const INTRO_BOOT_SCRIPT = `try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.setAttribute("data-intro","1")}}catch(e){}`;

/** The door stays still this long once it is on screen, then opens by itself (full load / between pages). */
const HOLD_MS = 1000;
/** Between pages there is no still moment: the door opens as soon as the next page has rendered behind it. */
const NAV_SETTLE_MS = 50;
/** ...and does not wait for a quiet main thread longer than this (its animations run on the compositor). */
const NAV_MAX_WAIT_MS = 600;
/** Full load: the vines fade in over the first half-second. Navigation: the whole door fades in over the old page (CSS: door-enter). */
const SCENE_FADE_MS = 500;
const NAV_FADE_MS = 250;
/** ...provided the page has finished its work: no long task for this long. */
const QUIET_MS = 300;
/** On a slow device, open anyway after this long once the page is there. */
const MAX_WAIT_MS = 2500;
/** A navigation that never lands (cancelled, offline) does not leave the door shut. */
const NAV_GIVE_UP_MS = 5000;

/**
 * Fetch the whole next page ahead (not only its shell), so the door opens on it almost at once.
 * Personal pages (account, booking, sign-in) are left to the normal navigation: always fresh.
 */
const FULL_PREFETCH = { kind: "full" } as unknown as PrefetchOptions;
const PERSONAL = /\/(compte|reservation|connexion|inscription)(\/|$)/;
function prefetchPage(router: ReturnType<typeof useRouter>, href: string, pathname: string) {
  if (PERSONAL.test(pathname)) router.prefetch(href);
  else router.prefetch(href, FULL_PREFETCH);
}

type Phase = "idle" | "entering" | "closed" | "opening" | "skipping" | "done";
type Labels = { enter: string; hint: string; skip: string; brand: string };

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The blue door in front of the page, on a whitewashed wall climbed by two
 * jasmines. It plays on every full load (boot script) and on every internal
 * navigation: the door fades in over the current page, the next page renders
 * behind it, then it opens the same way.
 *
 * Opening is pure CSS (see `.door-intro` in globals.css), transform and
 * opacity only: the leaves swing inwards, a warm light crosses the doorway,
 * then the whole scene fades while the page settles from scale 1.04 to 1.
 * The overlay stays in the DOM, hidden (`display: none`) between two passes.
 */
export function DoorIntro({ labels }: { labels: Labels }) {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("idle");
  /** Navigation in progress: where we come from, and when the new page landed. */
  const [nav, setNav] = useState<{ from: string; href: string; readyAt: number | null } | null>(null);
  const shownAt = useRef(0);
  const doorButton = useRef<HTMLButtonElement>(null);
  const skipButton = useRef<HTMLButtonElement>(null);
  VINE_IMAGES.forEach((src) => preload(src, { as: "image", fetchPriority: "high" }));

  // The two jasmines are ~570 small images: left out of the page's HTML, and added once the page has
  // loaded (they fade in anyway), so they weigh neither on the first paint nor on the main image's.
  // Not at all when the intro is off.
  const [vines, setVines] = useState(false);

  // Full load: activate only if the boot script decided the intro should play.
  useEffect(() => {
    if (document.documentElement.getAttribute("data-intro") !== "1") {
      setPhase("done");
      return;
    }
    let vineTimer = 0;
    const addVines = () => {
      vineTimer = window.setTimeout(() => setVines(true), 120);
    };
    if (document.readyState === "complete") addVines();
    else window.addEventListener("load", addVines, { once: true });
    shownAt.current = performance.getEntriesByType("paint").find((e) => e.name === "first-paint")?.startTime ?? 0;
    setPhase("closed");
    return () => {
      window.removeEventListener("load", addVines);
      window.clearTimeout(vineTimer);
    };
  }, []);

  // Internal links: the door closes over the page first, then the route is pushed behind it.
  // The next page is fetched as early as possible (hover, touch, click) so the door barely waits.
  useEffect(() => {
    const fetched = new Set<string>();
    const warm = (e: Event) => {
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a?.href) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname.startsWith("/api/") || url.pathname.startsWith("/admin") || fetched.has(url.pathname)) return;
      fetched.add(url.pathname);
      prefetchPage(router, url.pathname + url.search, url.pathname);
    };
    document.addEventListener("pointerover", warm, { passive: true });
    document.addEventListener("touchstart", warm, { passive: true });
    document.addEventListener("focusin", warm);
    return () => {
      document.removeEventListener("pointerover", warm);
      document.removeEventListener("touchstart", warm);
      document.removeEventListener("focusin", warm);
    };
  }, [router]);

  useEffect(() => {
    if (phase !== "done") return;
    const onClick = (e: globalThis.MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || !a.href || (a.target && a.target !== "_self") || a.hasAttribute("download") || a.dataset.noTransition !== undefined) return;
      const url = new URL(a.href, window.location.href);
      // Same page (anchors, filters in the query string), other sites, API and back office: no door.
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;
      if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/admin")) return;
      if (reducedMotion()) return;
      e.preventDefault(); // next/link checks this and leaves the navigation to us
      setNav({ from: window.location.pathname, href: url.pathname + url.search + url.hash, readyAt: null });
      shownAt.current = performance.now();
      document.documentElement.setAttribute("data-intro", "enter");
      document.documentElement.setAttribute("data-intro-nav", ""); // shorter timings (CSS)
      setPhase("entering");
      // Navigate at once: the next page renders while the door fades in over the current one.
      router.push(url.pathname + url.search + url.hash);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [phase, router]);

  // The new page has rendered behind the door.
  useEffect(() => {
    if (nav && nav.readyAt === null && pathname !== nav.from) setNav({ ...nav, readyAt: performance.now() });
  }, [pathname, nav]);

  const pageReady = !nav || nav.readyAt !== null;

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
  const open = useCallback(() => {
    if (pageReady) leave("opening");
  }, [leave, pageReady]);
  const skip = useCallback(() => leave("skipping"), [leave]);

  // Focus the door once it is enabled, so Enter / Space open it.
  useEffect(() => {
    if (phase === "closed") doorButton.current?.focus({ preventScroll: true });
  }, [phase]);

  // Then open by itself after a still moment, once the page is there and the main thread is quiet.
  useEffect(() => {
    if (phase !== "closed") return;
    if (!pageReady) {
      const giveUp = window.setTimeout(() => leave("opening"), NAV_GIVE_UP_MS);
      return () => window.clearTimeout(giveUp);
    }
    const readyAt = nav?.readyAt ?? shownAt.current;
    const earliest = nav ? Math.max(shownAt.current + NAV_FADE_MS, readyAt + NAV_SETTLE_MS) : shownAt.current + SCENE_FADE_MS + HOLD_MS;
    const latest = readyAt + (nav ? NAV_MAX_WAIT_MS : MAX_WAIT_MS);
    let busyUntil = 0;
    let observer: PerformanceObserver | undefined;
    if (PerformanceObserver.supportedEntryTypes?.includes("longtask")) {
      observer = new PerformanceObserver((list) => list.getEntries().forEach((e) => (busyUntil = Math.max(busyUntil, e.startTime + e.duration))));
      observer.observe({ type: "longtask", buffered: true });
    }
    let timer = 0;
    const check = () => {
      const now = performance.now();
      if (now >= latest || (now >= earliest && (nav || now - busyUntil >= QUIET_MS))) leave("opening");
      else timer = window.setTimeout(check, Math.max(nav ? 16 : 60, earliest - now));
    };
    // First check after the observer has delivered its buffered entries.
    timer = window.setTimeout(check, Math.max(nav ? 16 : 120, earliest - performance.now()));
    return () => {
      window.clearTimeout(timer);
      observer?.disconnect();
    };
  }, [phase, pageReady, nav, leave]);

  /** Navigation: the door is fully over the page; go. */
  const onAnimationEnd = (e: AnimationEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || phase !== "entering") return;
    document.documentElement.setAttribute("data-intro", "1");
    setPhase("closed");
  };

  /** The overlay's own fade has ended: hand the page back. */
  const onTransitionEnd = (e: TransitionEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || e.propertyName !== "opacity" || (phase !== "opening" && phase !== "skipping")) return;
    document.documentElement.removeAttribute("data-intro");
    document.documentElement.removeAttribute("data-intro-nav");
    const main = document.getElementById("main");
    main?.style.removeProperty("transform-origin");
    main?.focus({ preventScroll: true });
    setNav(null);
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
      data-mode={nav ? "nav" : "load"}
      onTransitionEnd={onTransitionEnd}
      onAnimationEnd={onAnimationEnd}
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
            {vines ? <DoorVines /> : null}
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
