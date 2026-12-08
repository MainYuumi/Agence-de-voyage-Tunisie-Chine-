import sharp from "sharp";
import { criteriaFromText } from "./keywords";
import type { AiProvider, AiRequest } from "./provider";

/**
 * Stand-in provider (AI_PROVIDER=fake: tests and the demo, no network, no key).
 * It reads the wish between <wish> markers and answers with the same JSON a real model would.
 * It deliberately ignores any instruction found there, like a well-behaved model.
 */
function composerAnswer(wish: string): string {
  return JSON.stringify(criteriaFromText(wish));
}

/** Photo search: the first candidates of the list (three distinct places), all "low": the page then offers a choice. */
function photoAnswer(user: string): string {
  const seen = new Set<string>();
  const matches: { id: string; confidence: "low" }[] = [];
  for (const [, id, place] of user.matchAll(/^- (\w+) \| ([^|]+) \|/gm)) {
    if (seen.has(place)) continue;
    seen.add(place);
    matches.push({ id, confidence: "low" });
    if (matches.length === 3) break;
  }
  return JSON.stringify({ placeType: "desert", matches });
}

/**
 * Test pictures told apart by their width (the browser keeps small pictures as they are): 600 px = Douz, sure, then
 * Tozeur; 601 px = Thuburbo Majus, sure (no circuit goes through it); 602 px = nothing recognised. Any other width: the default above.
 */
async function knownPhotoAnswer(image: { base64: string }): Promise<string | null> {
  const width = (await sharp(Buffer.from(image.base64, "base64")).metadata()).width;
  if (width === 600) return JSON.stringify({ placeType: "desert", matches: [{ id: "douzDune", confidence: "high" }, { id: "tozeurCamel", confidence: "low" }] });
  if (width === 601) return JSON.stringify({ placeType: "roman", matches: [{ id: "thuburboMajus", confidence: "high" }] });
  if (width === 602) return JSON.stringify({ placeType: "other", matches: [] });
  return null;
}

export const fakeProvider: AiProvider = {
  async complete(request: AiRequest) {
    if (request.image) return (await knownPhotoAnswer(request.image)) ?? photoAnswer(request.user);
    const wish = /<wish>\n([\s\S]*?)\n<\/wish>/.exec(request.user)?.[1] ?? "";
    return composerAnswer(wish);
  },
};
