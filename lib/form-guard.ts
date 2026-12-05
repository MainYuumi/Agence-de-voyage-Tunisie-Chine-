import "server-only";
import { clientIp, FORM_LIMIT, isRateLimited } from "./rate-limit";
import { verifyTurnstile } from "./turnstile";

/** Turnstile, then 3 messages per hour and per IP. Returns the IP to count the message against. */
export async function guard(scope: string, token: string | undefined): Promise<{ ip: string } | { error: "captcha" | "rateLimited" }> {
  const ip = await clientIp();
  if (!(await verifyTurnstile(token, ip))) return { error: "captcha" };
  if (await isRateLimited({ scope, ...FORM_LIMIT }, ip)) return { error: "rateLimited" };
  return { ip };
}
