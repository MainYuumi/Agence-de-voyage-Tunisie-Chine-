import { describe, expect, it } from "vitest";
import { firstName, formatPersonName, initials } from "@/lib/person-name";

describe("noms de personnes", () => {
  it("met une majuscule initiale aux noms tout en capitales ou tout en minuscules", () => {
    expect(formatPersonName("ZHAO LIN")).toBe("Zhao Lin");
    expect(formatPersonName("marie dupont")).toBe("Marie Dupont");
    expect(formatPersonName("JEAN-PIERRE D’ARC")).toBe("Jean-Pierre D’Arc");
    expect(formatPersonName("  ÉLODIE   MARTIN ")).toBe("Élodie Martin");
  });
  it("laisse intacts les noms déjà bien écrits et les noms chinois", () => {
    expect(formatPersonName("Yasmine Dhaou")).toBe("Yasmine Dhaou");
    expect(formatPersonName("McDonald Smith")).toBe("McDonald Smith");
    expect(formatPersonName("赵琳")).toBe("赵琳");
    expect(formatPersonName("")).toBe("");
    expect(formatPersonName(null)).toBe("");
  });
  it("prénom pour « Bonjour »", () => {
    expect(firstName("ZHAO Lin")).toBe("Lin");
    expect(firstName("Lin ZHAO")).toBe("Lin");
    expect(firstName("ZHAO LIN")).toBe("Zhao");
    expect(firstName("Yasmine Dhaou")).toBe("Yasmine");
    expect(firstName("赵琳")).toBe("赵琳");
  });
  it("initiales d'avatar", () => {
    expect(initials("ZHAO LIN")).toBe("ZL");
    expect(initials("Yasmine")).toBe("Y");
    expect(initials("赵琳")).toBe("赵琳");
    expect(initials("")).toBe("?");
  });
});
