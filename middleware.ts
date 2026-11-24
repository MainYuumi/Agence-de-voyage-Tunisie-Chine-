import NextAuth from "next-auth";
import createIntlMiddleware from "next-intl/middleware";
import { NextResponse } from "next/server";
import { authConfig } from "./auth.config";
import { routing } from "./i18n/routing";

const intlMiddleware = createIntlMiddleware(routing);
const { auth } = NextAuth(authConfig);

const LOCALE_PREFIX = /^\/(zh|fr|en)(?=\/|$)/;
/** Paths under [locale] that require a signed-in user. */
const PROTECTED = [/^\/compte(\/|$)/, /^\/reservation(\/|$)/];

export default auth((req) => {
  const { pathname, search } = req.nextUrl;
  const session = req.auth;

  // Back office: not localized, admins only.
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (!session?.user) {
      const url = new URL("/connexion", req.nextUrl);
      url.searchParams.set("callbackUrl", pathname + search);
      return NextResponse.redirect(url);
    }
    if (session.user.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", req.nextUrl));
    }
    return NextResponse.next();
  }

  const localeMatch = pathname.match(LOCALE_PREFIX);
  const prefix = localeMatch ? localeMatch[0] : "";
  const bare = pathname.slice(prefix.length) || "/";

  if (!session?.user && PROTECTED.some((re) => re.test(bare))) {
    const url = new URL(`${prefix}/connexion`, req.nextUrl);
    url.searchParams.set("callbackUrl", pathname + search);
    return NextResponse.redirect(url);
  }

  return intlMiddleware(req);
});

export const config = {
  // Node.js runtime: Auth.js (jose) uses APIs that the Edge runtime lacks.
  runtime: "nodejs",
  // Everything except API routes, Next internals and files with an extension.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
