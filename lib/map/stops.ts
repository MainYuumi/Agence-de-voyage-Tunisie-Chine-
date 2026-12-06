import { MAP_PROJECTION } from "./tunisia-shapes.generated";
import type { MapPlace } from "./places";

/** Longitude / latitude to the SVG's units (same projection as the generated outlines). */
export function project(lat: number, lng: number): { x: number; y: number } {
  const p = MAP_PROJECTION;
  return { x: Math.round((lng - p.lon0) * p.kx * 10) / 10, y: Math.round((p.lat0 - lat) * p.ky * 10) / 10 };
}

/** Great-circle distance in kilometres. */
export function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(rad(bLat - aLat) / 2) ** 2 + Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(rad(bLng - aLng) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export type TourStops = { slug: string; days: { lat: number; lng: number }[] };

/** Slugs of the tours with at least one stage within `radiusKm` of each place (the tours that "go through" it). */
export function toursByPlace(places: readonly MapPlace[], tours: readonly TourStops[]): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const place of places) {
    out[place.id] = tours.filter((t) => t.days.some((d) => distanceKm(place.lat, place.lng, d.lat, d.lng) <= place.radiusKm)).map((t) => t.slug);
  }
  return out;
}
