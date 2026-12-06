import { MAP_SHAPES, type MapRegion } from "@/lib/map/tunisia-shapes.generated";
import { routeLeg } from "@/lib/map/route";
import { project } from "@/lib/map/stops";

const FILL: Record<MapRegion, string> = { NORD: "#6FB3E8", SAHEL: "#F2B33D", SUD: "#0F5BA7" };
const OPACITY: Record<MapRegion, number> = { NORD: 0.4, SAHEL: 0.5, SUD: 0.5 };

/**
 * The route of a circuit on the stylised map, as a still SVG (no script): the same drawing as the composer's notebook,
 * cropped around the stages. Built on the server.
 */
export function TourMiniMap({ stops, label }: { stops: { lat: number; lng: number }[]; label: string }) {
  const points = stops.map((s) => project(s.lat, s.lng));
  const steps = points.filter((p, i) => i === 0 || Math.hypot(p.x - points[i - 1].x, p.y - points[i - 1].y) >= 2);
  if (!steps.length) return null;
  const legs = steps.slice(1).map((s, i) => routeLeg(steps[i], s));
  const xs = steps.map((s) => s.x);
  const ys = steps.map((s) => s.y);
  const pad = 30;
  let x0 = Math.min(...xs) - pad;
  let x1 = Math.max(...xs) + pad;
  let y0 = Math.min(...ys) - pad;
  let y1 = Math.max(...ys) + pad;
  // A square-ish window, never tighter than a regional view.
  const side = Math.max(x1 - x0, y1 - y0, 170);
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  x0 = cx - side / 2;
  y0 = cy - side / 2;
  x1 = cx + side / 2;
  y1 = cy + side / 2;
  const u = side / 220;
  return (
    <svg viewBox={`${x0} ${y0} ${x1 - x0} ${y1 - y0}`} role="img" aria-label={label} className="h-full w-full bg-[#EAF3FA]" preserveAspectRatio="xMidYMid slice">
      {(["NORD", "SAHEL", "SUD"] as const).map((region) => (
        <g key={region} opacity={OPACITY[region]} fill={FILL[region]} stroke={FILL[region]} strokeWidth={0.8} strokeLinejoin="round">
          {MAP_SHAPES.filter((s) => s.region === region).map((s) => (
            <path key={s.iso} d={s.d} />
          ))}
        </g>
      ))}
      <g fill="none" stroke="#0B3D6E" strokeWidth={2.4 * u} strokeLinecap="round" strokeLinejoin="round">
        {legs.map((leg, i) => (leg ? <path key={i} d={leg.d} /> : null))}
      </g>
      {steps.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={(i === 0 || i === steps.length - 1 ? 5 : 3.4) * u} fill={i === 0 ? "#FFFBF5" : "#0B3D6E"} stroke="#0B3D6E" strokeWidth={1.6 * u} />
      ))}
    </svg>
  );
}
