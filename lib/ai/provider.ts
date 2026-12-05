import "server-only";
import { aiSettings } from "./config";
import { fakeProvider } from "./fake";

/**
 * The language-model provider, behind one small interface. Anthropic (default), Gemini (Google AI Studio) and OpenAI-compatible APIs
 * (OpenAI, or any server speaking its chat format through AI_BASE_URL) are supported; `fake` is for tests.
 * Only the instructions, the sanitised sentence and, for the photo search, one downscaled image without metadata are
 * sent: never a name, an email address, an IP address or any account data.
 */
export type AiRequest = {
  system: string;
  user: string;
  image?: { mediaType: "image/jpeg"; base64: string };
};

export interface AiProvider {
  complete(request: AiRequest): Promise<string>;
}

export class AiUnavailableError extends Error {}
/** The provider is overloaded or the free quota is used up (HTTP 429 / 503): the visitor is told to come back later. */
export class AiBusyError extends AiUnavailableError {}

const TIMEOUT_MS = 25_000;
const MAX_OUTPUT_TOKENS = 400;

async function post(url: string, headers: Record<string, string>, body: unknown): Promise<unknown> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err) {
    // Too slow (the free tier slows down under load): same calm "try again later" as an exhausted quota.
    if (err instanceof Error && err.name === "TimeoutError") throw new AiBusyError("timeout");
    throw new AiUnavailableError(err instanceof Error ? err.message : "network");
  }
  // The answer may echo the request: only the status is logged.
  if (res.status === 429 || res.status === 503) throw new AiBusyError(`HTTP ${res.status}`);
  if (!res.ok) throw new AiUnavailableError(`HTTP ${res.status}`);
  return res.json();
}

function anthropic(baseUrl: string, apiKey: string, model: string): AiProvider {
  return {
    async complete({ system, user, image }) {
      const content: unknown[] = [];
      if (image) content.push({ type: "image", source: { type: "base64", media_type: image.mediaType, data: image.base64 } });
      content.push({ type: "text", text: user });
      const data = (await post(
        `${baseUrl}/v1/messages`,
        { "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
        { model, max_tokens: MAX_OUTPUT_TOKENS, temperature: 0, system, messages: [{ role: "user", content }] },
      )) as { content?: { type: string; text?: string }[] };
      return (data.content ?? []).map((c) => (c.type === "text" ? (c.text ?? "") : "")).join("");
    },
  };
}

function openai(baseUrl: string, apiKey: string, model: string): AiProvider {
  return {
    async complete({ system, user, image }) {
      const content: unknown[] = [{ type: "text", text: user }];
      if (image) content.push({ type: "image_url", image_url: { url: `data:${image.mediaType};base64,${image.base64}` } });
      const data = (await post(
        `${baseUrl}/chat/completions`,
        { authorization: `Bearer ${apiKey}` },
        {
          model,
          max_tokens: MAX_OUTPUT_TOKENS,
          temperature: 0,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: system },
            { role: "user", content },
          ],
        },
      )) as { choices?: { message?: { content?: string } }[] };
      return data.choices?.[0]?.message?.content ?? "";
    },
  };
}

/**
 * Gemini (Google AI Studio): `generateContent`, key in the `x-goog-api-key` header (never in the URL, which logs keep),
 * instructions as `systemInstruction`, JSON answer requested with `responseMimeType`. Gemini 3 models "think" before
 * answering and the thinking counts in the output budget: a small thinking level and a larger budget keep the JSON whole.
 */
function gemini(baseUrl: string, apiKey: string, model: string): AiProvider {
  return {
    async complete({ system, user, image }) {
      const parts: unknown[] = [{ text: user }];
      if (image) parts.push({ inline_data: { mime_type: image.mediaType, data: image.base64 } });
      const data = (await post(
        `${baseUrl}/models/${encodeURIComponent(model)}:generateContent`,
        { "x-goog-api-key": apiKey },
        {
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts }],
          generationConfig: { temperature: 0, maxOutputTokens: 2048, responseMimeType: "application/json", thinkingConfig: { thinkingLevel: "low" } },
        },
      )) as { candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[] };
      return (data.candidates?.[0]?.content?.parts ?? []).map((p) => (p.thought ? "" : (p.text ?? ""))).join("");
    },
  };
}

/** The configured provider, or null when AI is off (no AI_API_KEY). */
export function getProvider(): AiProvider | null {
  const s = aiSettings();
  if (!s) return null;
  if (s.provider === "fake") return fakeProvider;
  if (s.provider === "openai") return openai(s.baseUrl, s.apiKey, s.model);
  if (s.provider === "gemini") return gemini(s.baseUrl, s.apiKey, s.model);
  return anthropic(s.baseUrl, s.apiKey, s.model);
}
