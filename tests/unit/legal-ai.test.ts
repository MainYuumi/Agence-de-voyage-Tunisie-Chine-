import { describe, expect, it } from "vitest";
import { LEGAL } from "@/lib/content/legal";

describe("page de confidentialité : IA générative", () => {
  it.each([
    ["fr", "Fonctions d’intelligence artificielle", /Anthropic ou OpenAI/],
    ["zh", "人工智能功能", /Anthropic 或 OpenAI/],
    ["en", "Artificial intelligence features", /Anthropic or OpenAI/],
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
  });
});
