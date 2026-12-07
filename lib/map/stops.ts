import { MAP_PROJECTION } from "./tunisia-shapes.generated";
import { MAP_PLACES, type MapPlace } from "./places";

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

/** Within this distance of a stage, a circuit "goes through" a place even if no stage carries its name. */
export const THROUGH_RADIUS_KM = 15;

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

type Names = { zh: string; fr: string; en: string };

/** True when `text` (a stage's place) names the same town as `place` (accents and case ignored; « Tozeur » matches « Tozeur · Chebika »). */
export function placeMatches(photo: { place: Names }, text: string): boolean {
  const day = norm(text);
  if (!day) return false;
  return Object.values(photo.place).some((p) => {
    const n = norm(p);
    return n.length >= 2 && (day === n || day.includes(n) || (n.length >= 5 && n.includes(day)));
  });
}

export type TourWithStages = { slug: string; days: { place: string; lat: number; lng: number }[] };

/**
 * Circuits that go through a place: its name appears in the programme (a stage's `place`), or a stage lies within
 * 15 km of the place (coordinates of the map's place of the same name, Wikidata). Not only circuits that show a photo of it.
 */
export function toursThroughPlace(place: Names, tours: readonly TourWithStages[]): string[] {
  const named = { place };
  const spot = MAP_PLACES.find((m) => Object.values(m.name).some((n) => placeMatches(named, n)) || placeMatches({ place: m.name }, place.fr) || placeMatches({ place: m.name }, place.en));
  return tours
    .filter((t) => t.days.some((d) => placeMatches(named, d.place) || (spot !== undefined && distanceKm(spot.lat, spot.lng, d.lat, d.lng) <= THROUGH_RADIUS_KM)))
    .map((t) => t.slug);
}
