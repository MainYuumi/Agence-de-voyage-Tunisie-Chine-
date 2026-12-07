import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", () => ({ prisma: {} }));

import { placeMatches } from "@/lib/photo-usage";

const tozeur = { place: { zh: "托泽尔", fr: "Tozeur", en: "Tozeur" } };
const douz = { place: { zh: "杜兹", fr: "Douz", en: "Douz" } };

describe("photo d'un jour : correspondance du lieu", () => {
  it("accents et casse ignorés, lieu composé accepté", () => {
    expect(placeMatches(tozeur, "tozeur")).toBe(true);
    expect(placeMatches(tozeur, "Tozeur · Chebika")).toBe(true);
    expect(placeMatches({ place: { zh: "苏塞", fr: "Sousse", en: "Sousse" } }, "SOUSSE")).toBe(true);
    expect(placeMatches({ place: { zh: "凯鲁万", fr: "Kairouan", en: "Kairouan" } }, "Káirouan")).toBe(true);
  });
  it("un autre lieu ne correspond pas, un lieu vide non plus", () => {
    expect(placeMatches(douz, "Tozeur")).toBe(false);
    expect(placeMatches(douz, "")).toBe(false);
  });
  it("le nom chinois suffit", () => {
    expect(placeMatches(tozeur, "托泽尔")).toBe(true);
  });
});
