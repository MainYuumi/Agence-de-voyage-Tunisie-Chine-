"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

/** Side panel opened by a link (`?client=…`): Escape, the cross or a click outside close it by going to `closeHref`. */
export function Drawer({ title, closeHref, children }: { title: string; closeHref: string; children: ReactNode }) {
  const router = useRouter();
  const close = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    close.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") router.push(closeHref, { scroll: false });
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [router, closeHref]);

  return (
    <div className="fixed inset-0 z-50">
      <Link href={closeHref} scroll={false} aria-label="Fermer le panneau" tabIndex={-1} className="absolute inset-0 bg-ink/40" />
      <aside role="dialog" aria-modal="true" aria-label={title} className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col overflow-y-auto bg-surface shadow-[-20px_0_40px_-24px_rgba(11,61,110,0.5)] sm:w-[28rem]">
        <div className="flex items-center justify-between gap-4 bg-blue-deep px-5 py-4 text-chaux">
          <h2 className="font-serif text-2xl [overflow-wrap:anywhere]">{title}</h2>
          <Link ref={close} href={closeHref} scroll={false} aria-label="Fermer" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
            <X size={22} strokeWidth={1.5} aria-hidden />
          </Link>
        </div>
        <div className="space-y-8 p-5">{children}</div>
      </aside>
    </div>
  );
}
