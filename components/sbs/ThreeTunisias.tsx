"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Region } from "@/lib/constants";
import { TunisiaMap, type MapLabels, type MapPoint, type MapRegionInfo } from "@/components/map/TunisiaMap";
import { ArchPhoto } from "./ArchPhoto";

export type RegionPanel = {
  region: Region;
  name: string;
  places: string;
  body: string;
  season: string;
  link: string;
  image: { src: string; alt: string };
};

type Labels = { season: string };
export type MapData = { points: MapPoint[]; regions: MapRegionInfo[]; labels: MapLabels };

/* ------------------------------------------------------------------ */
/* Section                                                              */
/* ------------------------------------------------------------------ */

/**
 * The three Tunisias side by side (stacked on mobile), with a small map:
 * hovering or focusing a region on the map (or a panel) brings its panel
 * forward and quiets the other two. Transform and opacity only.
 */
export function ThreeTunisias({ panels, labels, map }: { panels: RegionPanel[]; labels: Labels; map: MapData }) {
  const [active, setActive] = useState<Region | null>(null);

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
      <div className="order-2 min-w-0 lg:sticky lg:top-28 lg:order-none lg:col-span-4 lg:self-start">
        <TunisiaMap points={map.points} regions={map.regions} labels={map.labels} active={active} onActive={setActive} />
      </div>
      <ul className="grid items-start gap-14 sm:grid-cols-3 sm:gap-6 lg:col-span-8 lg:gap-8">
        {panels.map((p) => {
          const dimmed = active !== null && active !== p.region;
          return (
            <li
              key={p.region}
              onMouseEnter={() => setActive(p.region)}
              onMouseLeave={() => setActive(null)}
              className={`mx-auto w-full max-w-[22rem] transition-[transform,opacity] duration-500 ease-[var(--ease-soft)] sm:max-w-none ${
                active === p.region ? "-translate-y-2" : ""
              } ${dimmed ? "opacity-70" : "opacity-100"}`}
            >
              <Link
                href={`/circuits?region=${p.region}`}
                onFocus={() => setActive(p.region)}
                onBlur={() => setActive(null)}
                className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-deep"
              >
                <ArchPhoto image={p.image} sizes="(min-width: 1024px) 24vw, (min-width: 640px) 32vw, 90vw" hoverLabel={p.link} />
                <h3 className="mt-6 font-serif text-3xl leading-tight transition-colors group-hover:text-blue md:text-4xl">{p.name}</h3>
                <p className="caption mt-2">{p.places}</p>
                <p className="mt-4 leading-relaxed text-muted">{p.body}</p>
                <p className="mt-5 border-t border-rule pt-4 text-sm">
                  <span className="eyebrow block">{labels.season}</span>
                  <span className="mt-1 block text-ink">{p.season}</span>
                </p>
                <span className="link-line mt-5 inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-blue">
                  {p.link}
                  <ArrowRight size={14} strokeWidth={1.5} aria-hidden />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
