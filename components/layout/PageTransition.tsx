"use client";

import { useEffect, useRef, useState, type TransitionEvent } from "react";
import { usePathname, useRouter } from "next/navigation";

type Phase = "idle" | "closing" | "closed" | "opening";

/** Gives up waiting for a slow page after this long and opens anyway. */
const MAX_WAIT_MS = 8000;

/**
 * Between two pages: two plain blue door leaves swing shut over the page,
 * the navigation happens behind them, and they swing open on the new page
 * (about 600 ms in all when the page is ready). Transform and opacity only.
 *
 * Internal link clicks are taken over in the capture phase (next/link then
 * skips its own navigation, it checks `defaultPrevented`); the route is pushed
 * once the leaves are shut. Not for back / forward, same-page links (anchors,
 * filters in the query string), new tabs, downloads, or reduced motion.
 */
export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("idle");
  const target = useRef<{ href: string; from: string } | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || !a.href || (a.target && a.target !== "_self") || a.hasAttribute("download") || a.dataset.noTransition !== undefined) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;
      if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/admin")) return;
      if (document.documentElement.hasAttribute("data-intro") || target.current) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault();
      target.current = { href: url.pathname + url.search + url.hash, from: window.location.pathname };
      setPhase("closing");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  // The new page has rendered behind the closed leaves: open them on the next frame.
  useEffect(() => {
    if (phase !== "closed" || !target.current || pathname === target.current.from) return;
    const raf = requestAnimationFrame(() => setPhase("opening"));
    return () => cancelAnimationFrame(raf);
  }, [phase, pathname]);

  // Safety net: a navigation that never lands (cancelled, offline) does not leave the page covered.
  useEffect(() => {
    if (phase !== "closed") return;
    const timer = window.setTimeout(() => setPhase("opening"), MAX_WAIT_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const onTransitionEnd = (e: TransitionEvent<HTMLDivElement>) => {
    if (e.propertyName !== "transform" || !e.currentTarget.classList.contains("page-leaf-left")) return;
    if (phase === "closing") {
      setPhase("closed");
      if (target.current) router.push(target.current.href);
    } else if (phase === "opening") {
      target.current = null;
      setPhase("idle");
    }
  };

  return (
    <div aria-hidden className="page-leaves pointer-events-none fixed inset-0 z-[95]" data-phase={phase}>
      <div className="page-leaf page-leaf-left" onTransitionEnd={onTransitionEnd} />
      <div className="page-leaf page-leaf-right" />
    </div>
  );
}
