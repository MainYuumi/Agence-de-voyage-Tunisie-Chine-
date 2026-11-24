"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useMemo } from "react";
import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip, useMap } from "react-leaflet";
import type { LatLngBoundsExpression, LatLngExpression } from "leaflet";

/** Fits the view to the stops once the container has its real size. */
function FitBounds({ bounds }: { bounds?: LatLngBoundsExpression }) {
  const map = useMap();
  useEffect(() => {
    if (!bounds) return;
    map.invalidateSize();
    // No animation: an animated zoom still running when the map unmounts
    // (fast navigation) makes Leaflet throw "_leaflet_pos" errors.
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 9, animate: false });
  }, [map, bounds]);
  return null;
}

export type MapStop = { lat: number; lng: number; label: string; index?: string };

/** Route map with numbered stops. Uses OpenStreetMap tiles and vector markers (no image assets). */
export default function LeafletMap({
  stops,
  showRoute = true,
  zoom = 7,
}: {
  stops: MapStop[];
  showRoute?: boolean;
  zoom?: number;
}) {
  const positions = useMemo<LatLngExpression[]>(() => stops.map((s) => [s.lat, s.lng]), [stops]);
  const bounds = useMemo<LatLngBoundsExpression | undefined>(() => {
    if (stops.length < 2) return undefined;
    const lats = stops.map((s) => s.lat);
    const lngs = stops.map((s) => s.lng);
    return [
      [Math.min(...lats), Math.min(...lngs)],
      [Math.max(...lats), Math.max(...lngs)],
    ];
  }, [stops]);

  if (stops.length === 0) return null;

  return (
    <MapContainer
      center={positions[0]}
      zoom={zoom}
      scrollWheelZoom={false}
      className="h-full w-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitBounds bounds={bounds} />
      {showRoute && positions.length > 1 ? (
        <Polyline positions={positions} pathOptions={{ color: "#9A5B3A", weight: 2, dashArray: "4 6" }} />
      ) : null}
      {stops.map((s, i) => (
        <CircleMarker
          key={`${s.lat}-${s.lng}-${i}`}
          center={[s.lat, s.lng]}
          radius={7}
          pathOptions={{ color: "#1C1A17", weight: 1.5, fillColor: "#FBF8F3", fillOpacity: 1 }}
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
