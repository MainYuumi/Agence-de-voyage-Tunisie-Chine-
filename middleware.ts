import NextAuth from "next-auth";
import createIntlMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { authConfig } from "./auth.config";
import { routing } from "./i18n/routing";
import { contentSecurityPolicy, makeNonce } from "./lib/csp";
import { sentryOrigin } from "./lib/sentry-options";

const intlMiddleware = createIntlMiddleware(routing);
const { auth } = NextAuth(authConfig);

const LOCALE_PREFIX = /^\/(zh|fr|en)(?=\/|$)/;
/** Paths under [locale] that require a signed-in user. */
const PROTECTED = [/^\/compte(\/|$)/, /^\/reservation(\/|$)/];
const DEV = process.env.NODE_ENV === "development";
const HTTPS = (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("https://");
const SENTRY_ORIGIN = sentryOrigin(process.env.SENTRY_DSN);

/** The response carries the CSP; the request forwarded to the app carries it too, with the nonce. */
function withCsp(res: NextResponse, csp: string): NextResponse {
  res.headers.set("Content-Security-Policy", csp);
  return res;
}

/** Pages that need the session at the door (redirects); everything else is public and cached. */
function needsSession(pathname: string): boolean {
  // Invitation link: public (the single-use token is the credential), served with the admin's nonce CSP.
  if (pathname.startsWith("/admin/invitation/")) return false;
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return true;
  const bare = pathname.replace(LOCALE_PREFIX, "") || "/";
  return PROTECTED.some((re) => re.test(bare));
}

const guarded = auth((req) => {
  const { pathname, search } = req.nextUrl;
  const session = req.auth;

  // Back office: not localized, admins only, second factor required. Rendered per request,
  // so its scripts carry a nonce (the layout reads x-nonce; Next.js reads the CSP header).
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const nonce = makeNonce();
    const csp = contentSecurityPolicy(nonce, DEV, HTTPS, SENTRY_ORIGIN);
    const headers = new Headers(req.headers);
    headers.set("x-nonce", nonce);
    headers.set("Content-Security-Policy", csp);
    if (!session?.user) {
      const url = new URL("/connexion", req.nextUrl);
      url.searchParams.set("callbackUrl", pathname + search);
      return NextResponse.redirect(url);
    }
    if (session.user.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", req.nextUrl));
    }
    const onSecondStep = pathname === "/admin/2fa" || pathname.startsWith("/admin/2fa/");
    if (session.user.mfaPending && !onSecondStep) {
      return NextResponse.redirect(new URL("/admin/2fa", req.nextUrl));
    }
    return withCsp(NextResponse.next({ request: { headers } }), csp);
  }

  // Account and booking: signed-in visitors only; an admin who has not given the second factor is not signed in.
  if (session?.user?.mfaPending) return NextResponse.redirect(new URL("/admin/2fa", req.nextUrl));
  if (!session?.user) {
    const prefix = pathname.match(LOCALE_PREFIX)?.[0] ?? "";
    const url = new URL(`${prefix}/connexion`, req.nextUrl);
    url.searchParams.set("callbackUrl", pathname + search);
    return NextResponse.redirect(url);
  }
  return publicResponse(req);
});

/** Language routing and the CSP, without reading the session: public pages are served from a cache. */
function publicResponse(req: NextRequest): NextResponse {
  if (req.nextUrl.pathname.startsWith("/admin/invitation/")) {
    const nonce = makeNonce();
    const csp = contentSecurityPolicy(nonce, DEV, HTTPS, SENTRY_ORIGIN);
    const headers = new Headers(req.headers);
    headers.set("x-nonce", nonce);
    headers.set("Content-Security-Policy", csp);
    return withCsp(NextResponse.next({ request: { headers } }), csp);
  }
  const csp = contentSecurityPolicy(null, DEV, HTTPS, SENTRY_ORIGIN);
  const headers = new Headers(req.headers);
  headers.set("Content-Security-Policy", csp);
  // next-intl copies the request's headers into the request it forwards.
  return withCsp(intlMiddleware(new NextRequest(req, { headers })), csp);
}

export default function middleware(req: NextRequest, event: Parameters<typeof guarded>[1]) {
  return needsSession(req.nextUrl.pathname) ? guarded(req, event) : publicResponse(req);
}

export const config = {
  // Node.js runtime: Auth.js (jose) uses APIs that the Edge runtime lacks.
  runtime: "nodejs",
  // Everything except API routes, Next internals and files with an extension.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
