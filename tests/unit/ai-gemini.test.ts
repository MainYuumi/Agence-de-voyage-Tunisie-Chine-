import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const ENV = { AI_PROVIDER: "gemini", GEMINI_API_KEY: "secret-gemini-key", AI_MODEL: "" };
const saved = { ...process.env };
afterEach(() => {
  vi.restoreAllMocks();
  process.env = { ...saved };
});

async function provider() {
  Object.assign(process.env, ENV);
  const mod = await import("@/lib/ai/provider");
  return { ...mod, p: mod.getProvider()! };
}

const answer = (body: unknown, status = 200) => vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify(body), { status }));

describe("fournisseur Gemini", () => {
  it("appelle generateContent : clé dans l'en-tête (jamais dans l'URL), instruction système, JSON demandé, image en inline_data", async () => {
    const f = answer({ candidates: [{ content: { parts: [{ text: '{"placeType":"coast","matches":[]}' }] } }] });
    const { p } = await provider();
    const out = await p.complete({ system: "SYS", user: "USER", image: { mediaType: "image/jpeg", base64: "AAAA" } });
    expect(out).toBe('{"placeType":"coast","matches":[]}');
    const [url, init] = f.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent");
    expect(url).not.toContain("secret-gemini-key");
    expect((init.headers as Record<string, string>)["x-goog-api-key"]).toBe("secret-gemini-key");
    const body = JSON.parse(String(init.body));
    expect(body.systemInstruction.parts[0].text).toBe("SYS");
    expect(body.contents[0].parts).toEqual([{ text: "USER" }, { inline_data: { mime_type: "image/jpeg", data: "AAAA" } }]);
    expect(body.generationConfig).toMatchObject({ temperature: 0, responseMimeType: "application/json" });
  });

  it("ignore les parties de réflexion et joint les morceaux de texte", async () => {
    answer({ candidates: [{ content: { parts: [{ text: "pensée", thought: true }, { text: '{"a":' }, { text: "1}" }] } }] });
    const { p } = await provider();
    expect(await p.complete({ system: "s", user: "u" })).toBe('{"a":1}');
  });

  it("429 (quota gratuit dépassé) et 503 : AiBusyError, sans contenu de la réponse dans le message", async () => {
    for (const status of [429, 503]) {
      answer({ error: { message: "quota exceeded for key secret-gemini-key" } }, status);
      const { p, AiBusyError } = await provider();
      const err = await p.complete({ system: "s", user: "u" }).catch((e: unknown) => e);
      expect(err).toBeInstanceOf(AiBusyError);
      expect((err as Error).message).toBe(`HTTP ${status}`);
    }
  });

  it("délai dépassé : AiBusyError aussi", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(Object.assign(new Error("The operation was aborted due to timeout"), { name: "TimeoutError" }));
    const { p, AiBusyError } = await provider();
    expect(await p.complete({ system: "s", user: "u" }).catch((e: unknown) => e)).toBeInstanceOf(AiBusyError);
  });

  it("une autre erreur HTTP : indisponible, pas « occupé »", async () => {
    answer({ error: {} }, 400);
    const { p, AiBusyError, AiUnavailableError } = await provider();
    const err = await p.complete({ system: "s", user: "u" }).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(AiUnavailableError);
    expect(err).not.toBeInstanceOf(AiBusyError);
  });
});
