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

export default auth((req) => {
  const { pathname, search } = req.nextUrl;
  const session = req.auth;

  // Next.js reads the nonce from the request's CSP header and puts it on its own scripts;
  // the layouts read x-nonce for theirs.
  const nonce = makeNonce();
  const csp = contentSecurityPolicy(nonce, DEV, HTTPS, SENTRY_ORIGIN);
  const headers = new Headers(req.headers);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", csp);

  // Back office: not localized, admins only, second factor required.
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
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

  const localeMatch = pathname.match(LOCALE_PREFIX);
  const prefix = localeMatch ? localeMatch[0] : "";
  const bare = pathname.slice(prefix.length) || "/";

  if (!session?.user && PROTECTED.some((re) => re.test(bare))) {
    const url = new URL(`${prefix}/connexion`, req.nextUrl);
    url.searchParams.set("callbackUrl", pathname + search);
    return NextResponse.redirect(url);
  }

  // next-intl copies the request's headers into the request it forwards.
  return withCsp(intlMiddleware(new NextRequest(req, { headers })), csp);
});

export const config = {
  // Node.js runtime: Auth.js (jose) uses APIs that the Edge runtime lacks.
  runtime: "nodejs",
  // Everything except API routes, Next internals and files with an extension.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
