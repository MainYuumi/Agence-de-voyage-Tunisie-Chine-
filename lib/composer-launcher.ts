/** Pages (path without language prefix) where the floating composer button is not shown. */
const HIDDEN = [/^\/composer(\/|$)/, /^\/compte(\/|$)/, /^\/reservation(\/|$)/, /^\/connexion(\/|$)/, /^\/inscription(\/|$)/, /^\/mot-de-passe-oublie(\/|$)/, /^\/nouveau-mot-de-passe(\/|$)/, /^\/verifier-email(\/|$)/];

export function launcherVisible(pathname: string): boolean {
  return !HIDDEN.some((re) => re.test(pathname));
}

/** A tour page has a fixed booking bar at the bottom of the screen below 1024 px: the button sits above it. */
export function hasBottomBar(pathname: string): boolean {
  return /^\/circuits\/[^/]+\/?$/.test(pathname);
}
