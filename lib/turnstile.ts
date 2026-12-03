import "server-only";
import { turnstileKeys } from "./env";

/**
 * Server-side check of a Cloudflare Turnstile token (single use, valid five minutes).
 * Fails closed: no token, a network error or a refusal all count as "not human".
 */
export async function verifyTurnstile(token: string | undefined, ip: string): Promise<boolean> {
  if (!token || token.length > 2048) return false;
  const body = new URLSearchParams({ secret: turnstileKeys().secretKey, response: token });
  if (ip !== "unknown") body.set("remoteip", ip);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(8000),
    });
    const data = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (!data.success) console.warn(JSON.stringify({ event: "turnstile.refused", codes: data["error-codes"] ?? [] }));
    return data.success === true;
  } catch (err) {
    console.error(JSON.stringify({ event: "turnstile.error", message: err instanceof Error ? err.message : String(err) }));
    return false;
  }
}
