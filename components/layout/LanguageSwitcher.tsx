"use client";

import { useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { LOCALES } from "@/lib/constants";

const LABELS: Record<string, { short: string; long: string; lang: string }> = {
  zh: { short: "中文", long: "中文（简体）", lang: "zh-Hans" },
  fr: { short: "FR", long: "Français", lang: "fr" },
  en: { short: "EN", long: "English", lang: "en" },
};

export function LanguageSwitcher({ locale, label }: { locale: string; label: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  const change = (next: string) => {
    if (next === locale) return;
    const search = typeof window !== "undefined" ? window.location.search : "";
    startTransition(() => {
      // pathname is the internal path (no locale prefix); dynamic segments are already filled in.
      router.replace(`${pathname}${search}`, { locale: next, scroll: false });
    });
  };

  return (
    <div role="group" aria-label={label} className={`flex items-center gap-1 text-[0.8rem] ${pending ? "opacity-60" : ""}`}>
      {LOCALES.map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 ? (
            <span aria-hidden className="px-1.5 text-rule">
              /
            </span>
          ) : null}
          <button
            type="button"
            lang={LABELS[l].lang}
            aria-label={LABELS[l].long}
            aria-current={l === locale ? "true" : undefined}
            onClick={() => change(l)}
            className={`min-h-8 px-1 tracking-[0.08em] transition-colors ${
              l === locale ? "text-ink underline decoration-1 underline-offset-[6px]" : "text-muted hover:text-ink"
            }`}
          >
            {LABELS[l].short}
          </button>
        </span>
      ))}
    </div>
  );
}
