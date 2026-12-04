"use client";

import { createContext, useContext, useId, useState, type ReactNode } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { EDITOR_LANGS, langStatus, type LangSuffix } from "@/lib/lang-status";

type Ctx = { active: LangSuffix; setActive: (l: LangSuffix) => void; tabsId: string };
const LangContext = createContext<Ctx | null>(null);

export function useActiveLang(): Ctx {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("LangProvider manquant");
  return ctx;
}

/** One language shown at a time, for every translatable field of the form (days and images included). */
export function LangProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<LangSuffix>("Fr");
  const tabsId = useId();
  return <LangContext.Provider value={{ active, setActive, tabsId }}>{children}</LangContext.Provider>;
}

/** Completeness of the three languages, live. */
export function useLangStatus() {
  const { control } = useFormContext();
  const values = useWatch({ control });
  return langStatus(values);
}

export function LangTabs() {
  const { active, setActive, tabsId } = useActiveLang();
  const status = useLangStatus();
  return (
    <div role="tablist" aria-label="Langue des textes" className="flex flex-wrap gap-1">
      {EDITOR_LANGS.map((l) => {
        const done = status[l.suffix].complete;
        const selected = active === l.suffix;
        return (
          <button
            key={l.suffix}
            type="button"
            role="tab"
            id={`${tabsId}-${l.suffix}`}
            aria-selected={selected}
            onClick={() => setActive(l.suffix)}
            onKeyDown={(e) => {
              if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
              e.preventDefault();
              const i = EDITOR_LANGS.findIndex((x) => x.suffix === l.suffix);
              const next = EDITOR_LANGS[(i + (e.key === "ArrowRight" ? 1 : EDITOR_LANGS.length - 1)) % EDITOR_LANGS.length];
              setActive(next.suffix);
              document.getElementById(`${tabsId}-${next.suffix}`)?.focus();
            }}
            tabIndex={selected ? 0 : -1}
            className={`inline-flex min-h-10 items-center gap-2 border px-4 text-sm transition-colors ${
              selected ? "border-ink bg-ink text-surface" : "border-rule bg-surface text-ink hover:border-muted"
            }`}
          >
            <span lang={l.lang} className="font-semibold">
              {l.label}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 text-[0.7rem] ${selected ? "text-surface" : done ? "text-ok" : "text-danger"}`}
              title={done ? `Version ${l.name} complète` : `Version ${l.name} incomplète : ${status[l.suffix].missing.length} champ(s) vide(s)`}
            >
              <span aria-hidden className={`h-2 w-2 rounded-full ${done ? "bg-ok" : "border border-current"} ${selected && done ? "bg-surface" : ""}`} />
              {done ? "complet" : "incomplet"}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Wrapper that shows its children only for one language (hidden, not unmounted: values and focus stay intact). */
export function LangPanel({ suffix, children }: { suffix: LangSuffix; children: ReactNode }) {
  const { active, tabsId } = useActiveLang();
  return (
    <div role="tabpanel" aria-labelledby={`${tabsId}-${suffix}`} hidden={active !== suffix}>
      {children}
    </div>
  );
}
