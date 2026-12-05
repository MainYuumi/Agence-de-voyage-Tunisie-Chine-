/**
 * Automated-test mode, shared by the site, the seed and the scripts (no Next.js or server-only import).
 *
 * DEMO_MODE is off unless it is explicitly "true" (never inferred from the address, not even on localhost).
 * Only the test scripts, the CI and the Vitest / Playwright configurations turn it on: it fills the database
 * with test accounts, allows the stand-in payment, the mail outbox, Turnstile test keys and the fake AI
 * provider. It changes nothing visible to visitors: no banner, no demo button.
 */
export function isLocalUrl(url: string): boolean {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(url);
}

export function resolveDemoMode(raw: string | undefined): boolean {
  return raw === "true";
}
