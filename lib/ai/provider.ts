import "server-only";
import { aiSettings } from "./config";
import { fakeProvider } from "./fake";

/**
 * The language-model provider, behind one small interface. Anthropic (default) and OpenAI-compatible APIs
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
    throw new AiUnavailableError(err instanceof Error ? err.message : "network");
  }
  // The answer may echo the request: only the status is logged.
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

/** The configured provider, or null when AI is off (no AI_API_KEY). */
export function getProvider(): AiProvider | null {
  const s = aiSettings();
  if (!s) return null;
  if (s.provider === "fake") return fakeProvider;
  return s.provider === "openai" ? openai(s.baseUrl, s.apiKey, s.model) : anthropic(s.baseUrl, s.apiKey, s.model);
}
