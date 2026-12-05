/**
 * AI settings (no Next.js or server-only import: lib/env.ts and the tests use it too).
 *
 * `AI_API_KEY` stays on the server. Without it, every AI feature (trip composer, photo search) is hidden:
 * `aiEnabled()` is false, the pages answer 404 and the home page shows nothing.
 * `AI_PROVIDER=fake` is a local stand-in for the tests and the demo (no network, no key): it understands a few
 * keywords. It is refused in production outside demo mode (lib/env.ts).
 */
export const AI_PROVIDERS = ["anthropic", "openai", "fake"] as const;
export type AiProviderName = (typeof AI_PROVIDERS)[number];

/** Default models, one per provider (AI_MODEL overrides). Vision capable. */
export const DEFAULT_MODELS = { anthropic: "claude-sonnet-5-5", openai: "gpt-4o-mini" } as const;

export type AiSettings = { provider: AiProviderName; apiKey: string; model: string; baseUrl: string };

export function aiSettings(source: NodeJS.ProcessEnv = process.env): AiSettings | null {
  const raw = source.AI_PROVIDER?.trim().toLowerCase();
  const provider: AiProviderName = (AI_PROVIDERS as readonly string[]).includes(raw ?? "") ? (raw as AiProviderName) : "anthropic";
  const apiKey = source.AI_API_KEY?.trim() ?? "";
  if (provider === "fake") return { provider, apiKey: "fake", model: "fake", baseUrl: "" };
  if (!apiKey) return null;
  const model = source.AI_MODEL?.trim() || DEFAULT_MODELS[provider];
  const baseUrl = (source.AI_BASE_URL?.trim() || (provider === "anthropic" ? "https://api.anthropic.com" : "https://api.openai.com/v1")).replace(/\/$/, "");
  return { provider, apiKey, model, baseUrl };
}

export function aiEnabled(source: NodeJS.ProcessEnv = process.env): boolean {
  return aiSettings(source) !== null;
}
