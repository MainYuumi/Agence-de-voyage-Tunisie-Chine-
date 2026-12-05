/**
 * Content-Security-Policy (middleware.ts). Two flavours of `script-src`:
 * - back office (`nonce` given): only scripts carrying a fresh per-request nonce, and what they load
 *   ('strict-dynamic': Next.js chunks). Those pages are rendered per request, so they can carry one.
 * - public pages (`nonce` null): they are built once and served from a cache to everyone, so no
 *   per-request nonce can exist. Scripts are the site's own files, the inline data Next.js writes
 *   into the page, and the Cloudflare Turnstile script.
 * Styles stay 'unsafe-inline': Framer Motion, Leaflet and Recharts write style attributes.
 * Edge-safe, no Node.js import.
 */
export function contentSecurityPolicy(nonce: string | null, dev: boolean, https: boolean, sentryOrigin: string | null = null): string {
  const scripts = nonce
    ? ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'"]
    : ["'self'", "'unsafe-inline'", "https://challenges.cloudflare.com"];
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": [...scripts, ...(dev ? ["'unsafe-eval'"] : [])],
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
