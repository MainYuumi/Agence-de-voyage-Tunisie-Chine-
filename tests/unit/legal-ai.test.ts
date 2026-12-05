import { describe, expect, it } from "vitest";
import { buildLegal } from "@/lib/content/legal";

const LEGAL = buildLegal({ name: "Test SARL", address: "1 rue X", phone: "+216 1", email: "a@b.tn", rne: "R1", matriculeFiscal: "M1", licenceOntt: "L1", inpdp: "I1" });

describe("page de confidentialité : IA générative", () => {
  it.each([
    ["fr", "Fonctions d’intelligence artificielle", /Anthropic, OpenAI ou Google Gemini/],
    ["zh", "人工智能功能", /Anthropic、OpenAI 或 Google Gemini/],
    ["en", "Artificial intelligence features", /Anthropic, OpenAI or Google Gemini/],
  ] as const)("%s : section dédiée, fournisseur nommé, photo jamais conservée, dictée vocale du navigateur", (locale, heading, provider) => {
    const doc = LEGAL.privacy[locale];
    const section = doc.sections.find((s) => s.h === heading);
    expect(section).toBeDefined();
    const text = section!.p.join(" ");
    expect(text).toMatch(provider);
    expect(text).toMatch(/Web Speech API/);
    expect(text).toMatch(/10/);
    // The sub-processor list and the transfers paragraph name the AI provider too.
    expect(JSON.stringify(doc)).toMatch(provider);
    // Google as processor, and its use of the requests to improve its services (free tier), without personal data.
    expect(text).toMatch(/Google AI Studio/);
    expect(text).toMatch(/améliorer ses services|改进其服务|improve its services/);
  });
});
