"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { MapPin, Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";

export type ProgrammeDay = {
  id: string;
  dayNumber: number;
  title: string;
  description: string;
  place: string;
  /** Photo of the place, only when a free one exists (lib/day-photos.ts). */
  photo?: { src: string; alt: string; credit: string; place: string };
};
type Day = ProgrammeDay;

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
          className="link-line text-sm font-medium text-ink"
          onClick={() => setOpen(allOpen ? new Set() : new Set(days.map((d) => d.id)))}
        >
          {allOpen ? t("collapseAll") : t("expandAll")}
        </button>
      </div>
      <ol className="tour-timeline mt-6">
        {days.map((d) => {
          const isOpen = open.has(d.id);
          const panelId = `${baseId}-panel-${d.id}`;
          const buttonId = `${baseId}-button-${d.id}`;
          return (
            <li key={d.id} className="tour-day" data-open={isOpen ? "" : undefined}>
              <span aria-hidden className="tour-day-marker" />
              <h3 className="font-sans text-base">
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggle(d.id)}
                  className="tour-day-button"
                >
                  <span className="sr-only">{t("day", { n: d.dayNumber })} : </span>
                  <span aria-hidden className="tour-day-number">
                    <span className="tour-day-word">{t("dayWord")}</span>
                    <span className="tour-day-digit">{d.dayNumber}</span>
                  </span>
                  <span className="min-w-0">
                    <span className="block font-serif text-2xl leading-tight text-ink md:text-[1.75rem]">{d.title}</span>
                    <span className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-muted">
                      <MapPin size={15} strokeWidth={1.5} aria-hidden className="shrink-0 text-earth" />
                      <span className="[overflow-wrap:anywhere]">{d.place}</span>
                    </span>
                  </span>
                  <span aria-hidden className="self-center text-earth">
                    {isOpen ? <Minus size={20} strokeWidth={1.5} /> : <Plus size={20} strokeWidth={1.5} />}
                  </span>
                </button>
              </h3>
              <div id={panelId} role="region" aria-labelledby={buttonId} hidden={!isOpen} className="tour-day-panel">
                {d.photo ? (
                  <figure className="tour-day-photo">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-t-[999px] border border-blue-deep/40">
                      <Image src={d.photo.src} alt={d.photo.alt} fill sizes="(min-width: 768px) 220px, 90vw" className="object-cover" loading="lazy" />
                    </div>
                    <figcaption className="mt-1.5 text-xs text-muted [overflow-wrap:anywhere]">
                      {d.photo.place} · {d.photo.credit}
                    </figcaption>
                  </figure>
                ) : null}
                <p className="max-w-2xl text-[1.0625rem] leading-relaxed text-ink">{d.description}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
