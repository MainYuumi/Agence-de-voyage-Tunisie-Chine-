"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MAP_SHAPES, MAP_SIZE, type MapRegion } from "@/lib/map/tunisia-shapes.generated";
import { routeLeg } from "@/lib/map/route";
import { project } from "@/lib/map/stops";

/** Region colours of the site's palette, as on the home page map. */
const FILL: Record<MapRegion, string> = { NORD: "#6FB3E8", SAHEL: "#F2B33D", SUD: "#0F5BA7" };
const OPACITY: Record<MapRegion, number> = { NORD: 0.4, SAHEL: 0.5, SUD: 0.5 };

export type JourneyStop = { lat: number; lng: number; place: string; /** Day of arrival, shown in the marker. */ day: number };

const LEG_SECONDS = 0.9;

/**
 * Stylised map of Tunisia for a composed trip: no governorate borders, no place names but the stages'. The route is
 * drawn leg by leg in soft curves that stay on land (lib/map/route.ts); stages carry the day they start on. With no
 * stage the map is empty, with a sentence. The view is cropped around the route.
 */
export function JourneyMap({
  stops,
  drawKey,
  animate,
  label,
  stepLabel,
  empty,
}: {
  stops: JourneyStop[];
  /** Changes when a new answer arrives: the route is drawn again, slowly. */
  drawKey: number;
  animate: boolean;
  label: string;
  stepLabel: (stop: JourneyStop) => string;
  empty?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 360, h: 480 });
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const read = () => setSize({ w: el.clientWidth || 360, h: el.clientHeight || 480 });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const points = useMemo(() => stops.map((s) => ({ ...s, ...project(s.lat, s.lng) })), [stops]);
  // Places visited on consecutive days at the same spot make one stage.
  const steps = useMemo(() => {
    const out: (typeof points)[number][] = [];
    for (const p of points) {
      const last = out[out.length - 1];
      if (last && Math.hypot(last.x - p.x, last.y - p.y) < 2) continue;
      out.push(p);
    }
    return out;
  }, [points]);
  const legs = useMemo(() => steps.slice(1).map((s, i) => routeLeg(steps[i], s)), [steps]);

  // Crop: the route's bounding box with some margin, never smaller than a regional window.
  const view = useMemo(() => {
    if (!steps.length) return { x: 0, y: 0, w: MAP_SIZE.width, h: MAP_SIZE.height };
    const xs = steps.map((s) => s.x);
    const ys = steps.map((s) => s.y);
    const pad = 34;
    let x0 = Math.min(...xs) - pad;
    let x1 = Math.max(...xs) + pad;
    let y0 = Math.min(...ys) - pad;
    let y1 = Math.max(...ys) + pad;
    const grow = (lo: number, hi: number, min: number) => (hi - lo < min ? [(lo + hi) / 2 - min / 2, (lo + hi) / 2 + min / 2] : [lo, hi]);
    [x0, x1] = grow(x0, x1, 150);
    [y0, y1] = grow(y0, y1, 190);
    // Fit the card's shape so the crop fills it.
    const ratio = size.w / size.h;
    if ((x1 - x0) / (y1 - y0) < ratio) {
      const w = (y1 - y0) * ratio;
      x0 -= (w - (x1 - x0)) / 2;
      x1 = x0 + w;
    } else {
      const h = (x1 - x0) / ratio;
      y0 -= (h - (y1 - y0)) / 2;
      y1 = y0 + h;
    }
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }, [steps, size]);

  // Pixels per map unit, to keep markers and text at a constant size whatever the crop.
  const ppu = Math.min(size.w / view.w, size.h / view.h);
  const u = (px: number) => px / ppu;

  // Drawing: legs appear one after the other (stroke offset on one path each, markers fade in).
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    setArmed(false);
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setArmed(true)));
    return () => cancelAnimationFrame(id);
  }, [drawKey]);
  const slow = animate && drawKey > 0;
  const shown = !slow || armed;

  return (
    <div ref={box} className="relative h-[26rem] w-full overflow-hidden border border-rule bg-[#EAF3FA] md:h-[34rem]">
      <svg viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} role="group" aria-label={label} className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid meet">
        {(["NORD", "SAHEL", "SUD"] as const).map((region) => (
          <g key={region} opacity={OPACITY[region]} fill={FILL[region]} stroke={FILL[region]} strokeWidth={0.8} strokeLinejoin="round" aria-hidden>
            {MAP_SHAPES.filter((s) => s.region === region).map((s) => (
              <path key={s.iso} d={s.d} />
            ))}
          </g>
        ))}

        <g key={drawKey} fill="none" stroke="#0B3D6E" strokeLinecap="round" strokeLinejoin="round" strokeWidth={u(2.6)} aria-hidden>
          {legs.map((leg, i) =>
            leg ? (
              <path
                key={i}
                d={leg.d}
                pathLength={1}
                strokeDasharray="1 1"
                style={{
                  strokeDashoffset: shown ? 0 : 1,
                  transition: slow ? `stroke-dashoffset ${LEG_SECONDS}s cubic-bezier(0.45, 0, 0.35, 1) ${i * LEG_SECONDS}s` : "none",
                }}
              />
            ) : null,
          )}
        </g>

        <g>
          {steps.map((s, i) => {
            const right = s.x < view.x + view.w * 0.55;
            return (
              <g
                key={`${drawKey}-${i}`}
                role="img"
                aria-label={stepLabel(s)}
                style={{ opacity: shown ? 1 : 0, transition: slow ? `opacity 0.6s ease ${Math.max(0, i - 1) * LEG_SECONDS + (i ? LEG_SECONDS * 0.8 : 0)}s` : "none" }}
              >
                <circle cx={s.x} cy={s.y} r={u(11)} fill="#FFFBF5" stroke="#0B3D6E" strokeWidth={u(1.6)} />
                <text x={s.x} y={s.y + u(4)} textAnchor="middle" fill="#0B3D6E" fontSize={u(11.5)} fontWeight={700}>
                  {s.day}
                </text>
                <text
                  x={s.x + (right ? 1 : -1) * u(17)}
                  y={s.y + u(4.5)}
                  textAnchor={right ? "start" : "end"}
                  fontSize={u(12.5)}
                  fill="#0B3D6E"
                  className="hidden sm:inline"
                  style={{ paintOrder: "stroke", stroke: "#FFFBF5", strokeWidth: u(3.4), strokeLinejoin: "round" }}
                >
                  {s.place}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
      {!steps.length && empty ? (
        <p className="pointer-events-none absolute inset-x-0 bottom-8 mx-auto max-w-[16rem] bg-[#FFFBF5]/90 px-4 py-3 text-center font-serif text-xl leading-snug text-blue-deep">{empty}</p>
      ) : null}
    </div>
  );
}
