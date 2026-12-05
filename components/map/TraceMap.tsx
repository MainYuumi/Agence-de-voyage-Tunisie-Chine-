"use client";

import { useEffect, useMemo } from "react";
import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip, useMap } from "react-leaflet";
import type { LatLngBoundsExpression, LatLngExpression } from "leaflet";
import type { MapStop } from "./LeafletMap";

function FitBounds({ bounds }: { bounds?: LatLngBoundsExpression }) {
  const map = useMap();
  useEffect(() => {
    if (!bounds) return;
    map.invalidateSize();
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 9, animate: false });
  }, [map, bounds]);
  return null;
}

/**
 * Itinerary map whose line is drawn stop by stop: the view is fitted to the whole trip, then only the first
 * `visible` stops are drawn (the composer raises it slowly, or sets it to the total when motion is reduced).
 */
export default function TraceMap({ stops, visible }: { stops: MapStop[]; visible: number }) {
  const bounds = useMemo<LatLngBoundsExpression | undefined>(() => {
    if (stops.length === 0) return undefined;
    const lats = stops.map((s) => s.lat);
    const lngs = stops.map((s) => s.lng);
    // A single stop: a small box around it, so that fitBounds does not zoom to the street.
    const pad = stops.length === 1 ? 0.3 : 0;
    return [
      [Math.min(...lats) - pad, Math.min(...lngs) - pad],
      [Math.max(...lats) + pad, Math.max(...lngs) + pad],
    ];
  }, [stops]);
  const shown = stops.slice(0, Math.max(0, visible));
  const line = shown.map<LatLngExpression>((s) => [s.lat, s.lng]);
  if (stops.length === 0) return null;

  return (
    <MapContainer center={[stops[0].lat, stops[0].lng]} zoom={7} scrollWheelZoom={false} className="h-full w-full">
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <FitBounds bounds={bounds} />
      {line.length > 1 ? <Polyline positions={line} pathOptions={{ color: "#0F5BA7", weight: 3, dashArray: "2 7", lineCap: "round" }} /> : null}
      {shown.map((s, i) => (
        <CircleMarker
          key={`${s.lat}-${s.lng}-${i}`}
          center={[s.lat, s.lng]}
          radius={i === shown.length - 1 ? 8 : 6}
          pathOptions={{ color: "#0B3D6E", weight: 1.5, fillColor: i === shown.length - 1 ? "#F2B33D" : "#FBFCFD", fillOpacity: 1 }}
        >
          <Tooltip direction="top" offset={[0, -6]}>
            {s.index ? `${s.index} · ` : ""}
            {s.label}
          </Tooltip>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
