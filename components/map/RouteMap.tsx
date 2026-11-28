"use client";

// Leaflet's stylesheet ships with the page's own CSS, not with the lazily loaded
// map chunk: if that chunk's CSS ever failed to load, the tiles would spill out
// of the frame unpositioned.
import "leaflet/dist/leaflet.css";
import dynamic from "next/dynamic";
import type { MapStop } from "./LeafletMap";

// Leaflet touches `window`: load it on the client only.
const LeafletMap = dynamic(() => import("./LeafletMap"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-rule/40" />,
});

export function RouteMap({
  stops,
  label,
  showRoute,
  zoom,
  className = "h-[420px] md:h-[520px]",
}: {
  stops: MapStop[];
  label: string;
  showRoute?: boolean;
  zoom?: number;
  className?: string;
}) {
  return (
    <div role="region" aria-label={label} className={`relative z-0 border border-rule ${className}`}>
      <LeafletMap stops={stops} showRoute={showRoute} zoom={zoom} />
    </div>
  );
}
