import { describe, expect, it } from "vitest";
import { MAP_PLACES } from "../../lib/map/places";
import { distanceKm, project, toursByPlace } from "../../lib/map/stops";
import { MAP_SHAPES, MAP_SIZE } from "../../lib/map/tunisia-shapes.generated";

describe("carte de la Tunisie", () => {
  it("les 24 gouvernorats sont tous là, répartis entre Nord, Sahel et Sud", () => {
    expect(MAP_SHAPES).toHaveLength(24);
    expect(new Set(MAP_SHAPES.map((s) => s.iso)).size).toBe(24);
    for (const region of ["NORD", "SAHEL", "SUD"]) expect(MAP_SHAPES.some((s) => s.region === region), region).toBe(true);
    for (const s of MAP_SHAPES) expect(s.d.length, s.iso).toBeGreaterThan(40);
  });

  it("chaque lieu tombe dans le cadre de la carte, et les identifiants sont uniques", () => {
    expect(new Set(MAP_PLACES.map((p) => p.id)).size).toBe(MAP_PLACES.length);
    for (const p of MAP_PLACES) {
      const { x, y } = project(p.lat, p.lng);
      expect(x, p.id).toBeGreaterThan(0);
      expect(x, p.id).toBeLessThan(MAP_SIZE.width);
      expect(y, p.id).toBeGreaterThan(0);
      expect(y, p.id).toBeLessThan(MAP_SIZE.height);
    }
  });

  it("le nord est en haut, l'est à droite", () => {
    const tunis = project(36.8, 10.17);
    const tozeur = project(33.92, 8.13);
    const djerba = project(33.78, 10.88);
    expect(tunis.y).toBeLessThan(tozeur.y);
    expect(djerba.x).toBeGreaterThan(tozeur.x);
  });

  it("distance : Tunis - Sfax, environ 240 km à vol d'oiseau", () => {
    expect(distanceKm(36.799, 10.17, 34.74, 10.76)).toBeGreaterThan(220);
    expect(distanceKm(36.799, 10.17, 34.74, 10.76)).toBeLessThan(260);
  });

  it("un circuit passe par un lieu si une étape est dans son rayon", () => {
    const res = toursByPlace(MAP_PLACES, [
      { slug: "a", days: [{ lat: 33.875, lng: 10.857 }] }, // Houmt Souk, Djerba
      { slug: "b", days: [{ lat: 36.8, lng: 10.17 }, { lat: 36.16, lng: 8.71 }] }, // Tunis, Le Kef
    ]);
    expect(res.djerba).toEqual(["a"]);
    expect(res.tunis).toEqual(["b"]);
    expect(res["le-kef"]).toEqual(["b"]);
    expect(res.sfax).toEqual([]);
  });
});
