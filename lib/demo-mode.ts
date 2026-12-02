/**
 * Demo mode, shared by the site, the seed and the scripts (no Next.js or server-only import).
 *
 * DEMO_MODE="true" or "false" decides. Left empty, the mode follows the site's address:
 * on for localhost, off anywhere else. In demo mode the site shows the university-project
 * banner and the demo account button, the seed creates demo accounts and bookings, and
 * the simulated payment stays available.
 */
export function isLocalUrl(url: string): boolean {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(url);
}

export function resolveDemoMode(raw: string | undefined, siteUrl: string): boolean {
  if (raw === "true") return true;
  if (raw === "false") return false;
  return isLocalUrl(siteUrl);
}
