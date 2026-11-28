"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Region } from "@/lib/constants";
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

type Labels = { season: string; mapLabel: string };

/* ------------------------------------------------------------------ */
/* Map                                                                  */
/* ------------------------------------------------------------------ */

/** Longitude / latitude to the map's units (an equirectangular sketch, x squeezed by cos 35°). */
const px = (lon: number) => Math.round((lon - 7.2) * 82 * 10) / 10;
const py = (lat: number) => Math.round((37.6 - lat) * 100 * 10) / 10;
const path = (pts: [number, number][]) => `M${pts.map(([lon, lat]) => `${px(lon)} ${py(lat)}`).join(" L")} Z`;

/** Simplified outline of mainland Tunisia, clockwise from Tabarka. */
const OUTLINE = path([
  [8.62, 36.94], [9.2, 37.18], [9.86, 37.34], [10.18, 37.18], [10.3, 36.95], [10.2, 36.8], [10.55, 36.78], [10.85, 36.95], [11.05, 37.08],
  [11.12, 36.85], [10.75, 36.5], [10.55, 36.35], [10.48, 36.1], [10.6, 35.88], [10.83, 35.77], [11.0, 35.6], [11.07, 35.5], [11.13, 35.24],
  [10.95, 35.0], [10.76, 34.74], [10.45, 34.48], [10.1, 34.28], [10.05, 33.95], [10.35, 33.7], [10.75, 33.55], [11.1, 33.25], [11.55, 33.15],
  [11.48, 32.6], [11.0, 32.2], [10.3, 31.6], [10.05, 30.85], [9.55, 30.23], [9.08, 31.2], [9.0, 32.1], [8.3, 32.55], [7.75, 33.2],
  [7.52, 33.9], [8.25, 34.65], [8.28, 35.3], [8.4, 35.9], [8.3, 36.45],
]);
/** Djerba, off the south-east coast. */
const DJERBA = path([[10.75, 33.92], [11.05, 33.88], [11.07, 33.7], [10.9, 33.63], [10.72, 33.72]]);

/** The three regions, as areas clipped to the outline (the centre-west stays neutral). */
const AREAS: Record<Region, string> = {
  NORD: path([[7, 38], [12, 38], [12, 36.05], [7, 36.05]]),
  SAHEL: path([[10.05, 36.05], [12, 36.05], [12, 34.55], [10.05, 34.55]]),
  SUD: path([[7, 34.55], [12, 34.55], [12, 30], [7, 30]]),
};

const TOWNS: { name: string; lon: number; lat: number; region: Region; end?: boolean }[] = [
  { name: "Tabarka", lon: 8.76, lat: 36.95, region: "NORD" },
  { name: "Sousse", lon: 10.64, lat: 35.83, region: "SAHEL" },
  { name: "Mahdia", lon: 11.06, lat: 35.5, region: "SAHEL" },
  { name: "El Jem", lon: 10.71, lat: 35.3, region: "SAHEL", end: true },
  { name: "Tozeur", lon: 8.13, lat: 33.92, region: "SUD" },
  { name: "Douz", lon: 9.02, lat: 33.46, region: "SUD" },
];

/** Where each region's name sits: inside the land, except the narrow Sahel, named out at sea. */
const LABEL_AT: Record<Region, { lon: number; lat: number; anchor: "middle" | "start" }> = {
  NORD: { lon: 9.6, lat: 36.4, anchor: "middle" },
  SAHEL: { lon: 11.35, lat: 35.05, anchor: "start" },
  SUD: { lon: 9.25, lat: 32.6, anchor: "middle" },
};

function TunisiaMap({
  panels,
  active,
  onActive,
  label,
}: {
  panels: RegionPanel[];
  active: Region | null;
  onActive: (r: Region | null) => void;
  label: string;
}) {
  return (
    <svg viewBox="0 0 470 760" role="img" aria-label={label} className="h-auto w-full">
      <defs>
        <clipPath id="tn-outline">
          <path d={OUTLINE} />
          <path d={DJERBA} />
        </clipPath>
      </defs>
      {/* Regions: tinted when active, each a link to its circuits. */}
      <g clipPath="url(#tn-outline)">
        {panels.map((p) => (
          <Link
            key={p.region}
            href={`/circuits?region=${p.region}`}
            aria-label={p.link}
            onMouseEnter={() => onActive(p.region)}
            onMouseLeave={() => onActive(null)}
            onFocus={() => onActive(p.region)}
            onBlur={() => onActive(null)}
            className="focus-visible:outline-none"
          >
            <path
              d={AREAS[p.region]}
              className={`transition-[fill-opacity] duration-300 ${active === p.region ? "fill-blue [fill-opacity:0.18]" : "fill-blue [fill-opacity:0.04]"}`}
            />
          </Link>
        ))}
      </g>
      {/* Region borders: thin lines. */}
      <g clipPath="url(#tn-outline)" className="pointer-events-none" stroke="#0F5BA7" strokeOpacity={0.35} strokeWidth={1} fill="none">
        <line x1={0} y1={py(36.05)} x2={470} y2={py(36.05)} />
        <line x1={px(10.05)} y1={py(36.05)} x2={px(10.05)} y2={py(34.55)} />
        <line x1={0} y1={py(34.55)} x2={470} y2={py(34.55)} />
      </g>
      <path d={OUTLINE} fill="none" stroke="#0B3D6E" strokeWidth={1.5} strokeLinejoin="round" className="pointer-events-none" />
      <path d={DJERBA} fill="none" stroke="#0B3D6E" strokeWidth={1.5} strokeLinejoin="round" className="pointer-events-none" />
      <g className="pointer-events-none">
        {TOWNS.map((t) => (
          <g key={t.name} className={`transition-opacity duration-300 ${active && active !== t.region ? "opacity-40" : "opacity-100"}`}>
            <circle cx={px(t.lon)} cy={py(t.lat)} r={4.5} fill="#0B3D6E" />
            <text x={px(t.lon) + (t.end ? -10 : 9)} y={py(t.lat) + 7} textAnchor={t.end ? "end" : "start"} className="fill-ink text-[21px]">
              {t.name}
            </text>
          </g>
        ))}
        {panels.map((p) => (
          <text
            key={p.region}
            x={px(LABEL_AT[p.region].lon)}
            y={py(LABEL_AT[p.region].lat)}
            textAnchor={LABEL_AT[p.region].anchor}
            className={`font-serif text-[40px] transition-colors duration-300 ${active === p.region ? "fill-blue" : "fill-blue-deep"}`}
          >
            {p.name}
          </text>
        ))}
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Section                                                              */
/* ------------------------------------------------------------------ */

/**
 * The three Tunisias side by side (stacked on mobile), with a small map:
 * hovering or focusing a region on the map (or a panel) brings its panel
 * forward and quiets the other two. Transform and opacity only.
 */
export function ThreeTunisias({ panels, labels }: { panels: RegionPanel[]; labels: Labels }) {
  const [active, setActive] = useState<Region | null>(null);

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
      <div className="mx-auto w-52 sm:w-60 lg:sticky lg:top-28 lg:col-span-3 lg:mx-0 lg:w-full lg:max-w-[17rem] lg:self-start">
        <TunisiaMap panels={panels} active={active} onActive={setActive} label={labels.mapLabel} />
      </div>
      <ul className="grid items-start gap-14 sm:grid-cols-3 sm:gap-6 lg:col-span-9 lg:gap-8">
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
