/**
 * Content-Security-Policy, with a fresh nonce for every request (middleware.ts).
 * Scripts: only those carrying the nonce, and what they load ('strict-dynamic': Next.js chunks,
 * the Cloudflare Turnstile script). Styles stay 'unsafe-inline': Framer Motion, Leaflet and
 * Recharts write style attributes. Edge-safe, no Node.js import.
 */
export function contentSecurityPolicy(nonce: string, dev: boolean, https: boolean, sentryOrigin: string | null = null): string {
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'", ...(dev ? ["'unsafe-eval'"] : [])],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:", "https://images.unsplash.com", "https://*.tile.openstreetmap.org"],
    "font-src": ["'self'"],
    // Sentry: the origin of SENTRY_DSN, only when it is set.
    "connect-src": ["'self'", "https://challenges.cloudflare.com", ...(sentryOrigin ? [sentryOrigin] : []), ...(dev ? ["ws:"] : [])],
    "frame-src": ["https://challenges.cloudflare.com"],
    "frame-ancestors": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "object-src": ["'none'"],
    "worker-src": ["'self'", "blob:"],
  };
  const policy = Object.entries(directives).map(([k, v]) => `${k} ${v.join(" ")}`);
  // Only for a site served over https (not `next start` on http://localhost).
  if (https) policy.push("upgrade-insecure-requests");
  return policy.join("; ");
}

export function makeNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes));
}
