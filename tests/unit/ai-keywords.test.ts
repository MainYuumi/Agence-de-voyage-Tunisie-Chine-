import { describe, expect, it } from "vitest";
import { completeCriteria, criteriaFromText, hasSignal } from "@/lib/ai/keywords";
import { criteriaSchema } from "@/lib/ai/criteria";
import { paramsFromCriteria } from "@/lib/ai/compose";

describe("critères lus dans les mots, sans IA", () => {
  it("« Neige 10 jours calme » : Nord, 10 jours, rythme calme, en hiver", () => {
    const c = criteriaFromText("Neige 10 jours calme");
    expect(c).toMatchObject({ regions: ["NORD"], days: 10, pace: "calm", month: 1 });
    expect(paramsFromCriteria(c)).toMatchObject({ regions: ["NORD"], days: 10, adventure: 20 });
  });

  it("comprend le chinois et l'anglais", () => {
    expect(criteriaFromText("8天 沙漠 轻松")).toMatchObject({ regions: ["SUD"], days: 8, pace: "calm", interests: ["desert"] });
    expect(criteriaFromText("5 days on the coast in june")).toMatchObject({ regions: ["SAHEL"], days: 5, month: 6 });
  });

  it("borne les jours et reste conforme au schéma", () => {
    expect(criteriaFromText("30 jours").days).toBe(14);
    expect(criteriaSchema.safeParse(criteriaFromText("2 jours au sud en août pour 3 personnes")).success).toBe(true);
  });

  it("sans mot utile : aucun signal", () => {
    expect(hasSignal(criteriaFromText("bonjour"))).toBe(false);
    expect(hasSignal(criteriaFromText("10 jours"))).toBe(true);
  });

  it("complète la réponse du fournisseur sans jamais la contredire", () => {
    const ai = criteriaSchema.parse({ regions: ["SUD"], days: null });
    const done = completeCriteria(ai, criteriaFromText("Neige 10 jours calme"));
    expect(done).toMatchObject({ regions: ["SUD"], days: 10, pace: "calm" });
  });
});
