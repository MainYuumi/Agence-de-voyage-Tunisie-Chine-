"use client";

import "leaflet/dist/leaflet.css";
import dynamic from "next/dynamic";
import type { MapStop } from "./LeafletMap";

const TraceMap = dynamic(() => import("./TraceMap"), { ssr: false, loading: () => <div className="h-full w-full animate-pulse bg-rule/40" /> });

export function TraceRouteMap({ stops, visible, label }: { stops: MapStop[]; visible: number; label: string }) {
  return (
    <div role="region" aria-label={label} className="relative z-0 h-[340px] border border-rule md:h-[460px]">
      <TraceMap stops={stops} visible={visible} />
    </div>
  );
}
