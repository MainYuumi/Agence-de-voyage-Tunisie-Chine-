"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * Thin progress line under the header, shown as soon as an internal link is
 * clicked and hidden when the new route has rendered. Gives every click instant
 * feedback without a loading.tsx boundary (which would stream the response and
 * turn real 404s into 200s).
 */
export function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [active, setActive] = useState(false);

  // Route changed: navigation finished.
  useEffect(() => setActive(false), [pathname, searchParams]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      // Capture phase, before next/link calls preventDefault() for client-side navigation.
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || !a.href || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      setActive(true);
    };
    // Back/forward also navigates.
    const onPop = () => setActive(true);
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
    };
  }, []);

  // Safety net: never leave the bar running if a navigation is cancelled.
  useEffect(() => {
    if (!active) return;
    const t = window.setTimeout(() => setActive(false), 15000);
    return () => window.clearTimeout(t);
  }, [active]);

  return (
    <div
      aria-hidden
      data-navigating={active ? "true" : undefined}
      className={`pointer-events-none fixed inset-x-0 top-16 z-[60] h-px overflow-hidden transition-opacity duration-200 md:top-20 ${
        active ? "opacity-100" : "opacity-0"
      }`}
    >
      <div className="h-px w-full animate-[loading-bar_1.2s_var(--ease-soft)_infinite] bg-earth" />
    </div>
  );
}
