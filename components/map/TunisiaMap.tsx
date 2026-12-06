"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { MAP_SHAPES, MAP_SIZE, type MapRegion } from "@/lib/map/tunisia-shapes.generated";

export type MapPoint = {
  id: string;
  name: string;
  x: number;
  y: number;
  region: MapRegion;
  main: boolean;
  labelLeft?: boolean;
  /** Spoken label: the name and how many circuits go through it. */
  aria: string;
  tours: { slug: string; title: string; days: string }[];
};

export type MapRegionInfo = { region: MapRegion; name: string; href: string; label: string; x: number; y: number };

export type MapLabels = {
  map: string;
  hint: string;
  noTour: string;
  close: string;
  attribution: string;
};

/** Region colours: the site's palette (sky blue, ceramic yellow, Sidi Bou Saïd blue), tinted so the outlines and names stay readable. */
const FILL: Record<MapRegion, string> = { NORD: "#6FB3E8", SAHEL: "#F2B33D", SUD: "#0F5BA7" };
const OPACITY: Record<MapRegion, number> = { NORD: 0.4, SAHEL: 0.5, SUD: 0.5 };

/**
 * Real outlines of Tunisia and its 24 governorates, coloured by region (North, Sahel, South). A dot per main place:
 * hover, touch, focus or Enter shows its name and the circuits that go through it (a panel under the map, announced politely).
 * Hovering a region tints it and calls `onActive` so the matching photo panel comes forward.
 */
export function TunisiaMap({
  points,
  regions,
  labels,
  active,
  onActive,
}: {
  points: MapPoint[];
  regions: MapRegionInfo[];
  labels: MapLabels;
  active: MapRegion | null;
  onActive: (r: MapRegion | null) => void;
}) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const selected = points.find((p) => p.id === (hovered ?? pinned)) ?? null;
  const regionName = (r: MapRegion) => regions.find((x) => x.region === r)?.name ?? r;

  return (
    <div>
      <svg viewBox={`0 0 ${MAP_SIZE.width} ${MAP_SIZE.height}`} role="group" aria-label={labels.map} className="mx-auto h-auto w-full max-w-[26rem]">
        {/* The three regions: each governorate is drawn in its region's colour; the region is a link to its circuits. */}
        {regions.map((info) => (
          <Link
            key={info.region}
            href={info.href}
            aria-label={info.label}
            onMouseEnter={() => onActive(info.region)}
            onMouseLeave={() => onActive(null)}
            onFocus={() => onActive(info.region)}
            onBlur={() => onActive(null)}
            className="focus-visible:outline-none"
          >
            <g stroke="#FFFBF5" strokeWidth={0.9} strokeLinejoin="round">
              {MAP_SHAPES.filter((s) => s.region === info.region).map((s) => (
                <path
                  key={s.iso}
                  d={s.d}
                  fill={FILL[info.region]}
                  fillOpacity={active === info.region ? OPACITY[info.region] + 0.25 : OPACITY[info.region]}
                  className="transition-[fill-opacity] duration-300"
                />
              ))}
            </g>
          </Link>
        ))}
        <g className="pointer-events-none" aria-hidden>
          {regions.map((info) => (
            <text
              key={info.region}
              x={info.x}
              y={info.y}
              textAnchor="middle"
              className={`font-serif text-[27px] transition-colors duration-300 ${active === info.region ? "fill-blue" : "fill-blue-deep"}`}
              style={{ paintOrder: "stroke", stroke: "#FFFBF5", strokeWidth: 4, strokeLinejoin: "round" }}
            >
              {info.name}
            </text>
          ))}
        </g>
        {/* Places */}
        <g>
          {points.map((p) => {
            const on = selected?.id === p.id;
            const left = p.labelLeft ?? p.x > MAP_SIZE.width * 0.76;
            const dim = active !== null && active !== p.region;
            return (
              <g
                key={p.id}
                role="button"
                tabIndex={0}
                aria-label={p.aria}
                aria-pressed={pinned === p.id}
                className={`cursor-pointer outline-none transition-opacity duration-300 focus-visible:[&_.ring]:stroke-blue-deep ${dim ? "opacity-40" : "opacity-100"}`}
                onMouseEnter={() => setHovered(p.id)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(p.id)}
                onBlur={() => setHovered(null)}
                onClick={() => setPinned(pinned === p.id ? null : p.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setPinned(pinned === p.id ? null : p.id);
                  } else if (e.key === "Escape") setPinned(null);
                }}
              >
                {/* Large invisible target for fingers. */}
                <circle cx={p.x} cy={p.y} r={13} fill="transparent" />
                <circle className="ring" cx={p.x} cy={p.y} r={on ? 9 : 7.5} fill="none" stroke={on ? "#0B3D6E" : "transparent"} strokeWidth={1.5} />
                <circle cx={p.x} cy={p.y} r={on ? 5.2 : 4} fill={p.tours.length > 0 ? "#0B3D6E" : "#FFFBF5"} stroke="#0B3D6E" strokeWidth={1.4} />
                {p.main ? (
                  <text
                    x={p.x + (left ? -9 : 9)}
                    y={p.y + 4.5}
                    textAnchor={left ? "end" : "start"}
                    className="hidden fill-ink text-[12.5px] sm:inline"
                    style={{ paintOrder: "stroke", stroke: "#FFFBF5", strokeWidth: 3, strokeLinejoin: "round" }}
                  >
                    {p.name.split(/[（(]/)[0].trim()}
                  </text>
                ) : null}
              </g>
            );
          })}
        </g>
      </svg>

      {/* Details of the place under the finger or the cursor. */}
      <div className="mt-5 min-h-[7.5rem] border-t border-rule pt-4" aria-live="polite">
        {selected ? (
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-serif text-2xl leading-tight">{selected.name}</p>
                <p className="caption mt-1">{regionName(selected.region)}</p>
              </div>
              {pinned ? (
                <button type="button" onClick={() => setPinned(null)} className="-mr-2 -mt-1 p-2 text-muted hover:text-ink" aria-label={labels.close}>
                  <X size={18} strokeWidth={1.5} aria-hidden />
                </button>
              ) : null}
            </div>
            {selected.tours.length > 0 ? (
              <ul className="mt-3 space-y-2 text-[0.95rem]">
                {selected.tours.map((t) => (
                  <li key={t.slug}>
                    <Link href={`/circuits/${t.slug}`} className="link-line">
                      {t.title}
                    </Link>
                    <span className="text-muted"> · {t.days}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[0.95rem] text-muted">{labels.noTour}</p>
            )}
          </div>
        ) : (
          <p className="text-[0.95rem] text-muted">{labels.hint}</p>
        )}
      </div>
      <p className="mt-3 text-xs text-muted">{labels.attribution}</p>
    </div>
  );
}
