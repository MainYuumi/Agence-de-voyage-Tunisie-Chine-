"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";

/**
 * One IntersectionObserver for every `.reveal` element on the page.
 * Elements fade and slide in once, when they first enter the viewport (those of the first screen are
 * never hidden: see `.reveal` in globals.css).
 */
export function RevealProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );

    const scan = () => {
      document.querySelectorAll<HTMLElement>(".reveal:not(.is-visible)").forEach((el) => {
        if (reduce) el.classList.add("is-visible");
        else observer.observe(el);
      });
    };
    // First screen: already visible, it must not blink out and back in once the effect is armed.
    const root = document.documentElement;
    if (!root.classList.contains("reveal-armed")) {
      document.querySelectorAll<HTMLElement>(".reveal").forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.92) el.classList.add("is-visible");
      });
      root.classList.add("reveal-armed");
    }
    scan();

    const mutations = new MutationObserver(scan);
    mutations.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, [pathname]);

  return <>{children}</>;
}
