"use client";

import { useId, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";

type Day = { id: string; dayNumber: number; title: string; description: string; place: string };

export function ProgrammeAccordion({ days }: { days: Day[] }) {
  const t = useTranslations("tour");
  const [open, setOpen] = useState<Set<string>>(() => new Set(days.slice(0, 1).map((d) => d.id)));
  const baseId = useId();
  const allOpen = open.size === days.length;

  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div>
      <div className="flex justify-end">
        <button
          type="button"
          className="link-line text-sm"
          onClick={() => setOpen(allOpen ? new Set() : new Set(days.map((d) => d.id)))}
        >
          {allOpen ? t("collapseAll") : t("expandAll")}
        </button>
      </div>
      <ol className="mt-6 border-t border-rule">
        {days.map((d) => {
          const isOpen = open.has(d.id);
          const panelId = `${baseId}-panel-${d.id}`;
          const buttonId = `${baseId}-button-${d.id}`;
          return (
            <li key={d.id} className="border-b border-rule">
              <h3 className="font-sans text-base">
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggle(d.id)}
                  className="grid w-full grid-cols-[4.5rem_1fr_auto] items-baseline gap-4 py-6 text-left md:grid-cols-[6rem_1fr_auto]"
                >
                  <span className="caption">{t("day", { n: d.dayNumber })}</span>
                  <span>
                    <span className="block font-serif text-2xl leading-tight md:text-[1.75rem]">{d.title}</span>
                    <span className="mt-1 block text-sm text-muted">{d.place}</span>
                  </span>
                  <span aria-hidden className="self-center text-muted">
                    {isOpen ? <Minus size={18} strokeWidth={1.25} /> : <Plus size={18} strokeWidth={1.25} />}
                  </span>
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                hidden={!isOpen}
                className="pb-8 pl-[5.5rem] pr-8 text-muted md:pl-[7rem]"
              >
                <p className="max-w-2xl leading-relaxed">{d.description}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
