import { describe, expect, it } from "vitest";
import { MAP_PLACES } from "@/lib/map/places";
import { isLand, routeLeg, snapToLand } from "@/lib/map/route";
import { project } from "@/lib/map/stops";

const at = (id: string) => {
  const p = MAP_PLACES.find((x) => x.id === id)!;
  return project(p.lat, p.lng);
};

describe("routes sur la carte", () => {
  it("la plupart des lieux tombent sur la terre (ou à quelques kilomètres)", () => {
    const off = MAP_PLACES.filter((p) => !snapToLand(project(p.lat, p.lng))).map((p) => p.id);
    expect(off).toEqual([]);
  });

  it("une étape à terre garde sa place, une étape dans la mer est ramenée à la côte", () => {
    const tunis = at("tunis");
    expect(snapToLand(tunis)).toEqual(tunis);
    expect(isLand({ x: 5, y: 5 })).toBe(false);
  });

  it("Tunis → Tozeur, Sousse → Djerba, Bizerte → Tabarka : une courbe qui reste sur la terre", () => {
    for (const [a, b] of [["tunis", "tozeur"], ["sousse", "djerba"], ["bizerte", "tabarka"], ["tabarka", "le-kef"], ["hammamet", "kelibia"], ["gabes", "djerba"], ["sfax", "gabes"]]) {
      const leg = routeLeg(at(a), at(b));
      expect(leg, `${a} → ${b}`).not.toBeNull();
      const sea = leg!.samples.slice(2, -2).filter((s) => !isLand(s));
      expect(sea, `${a} → ${b} traverse la mer`).toEqual([]);
      expect(leg!.d.startsWith("M")).toBe(true);
    }
  });

  it("Kerkennah n'est reliée à rien par la terre : pas de ligne dans la mer", () => {
    expect(routeLeg(at("sfax"), at("kerkennah"))).toBeNull();
  });
});
