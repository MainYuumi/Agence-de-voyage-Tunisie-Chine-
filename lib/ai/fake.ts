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

export const fakeProvider: AiProvider = {
  async complete(request: AiRequest) {
    if (request.image) return photoAnswer(request.user);
    const wish = /<wish>\n([\s\S]*?)\n<\/wish>/.exec(request.user)?.[1] ?? "";
    return composerAnswer(wish);
  },
};
