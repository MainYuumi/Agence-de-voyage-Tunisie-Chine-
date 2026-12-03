import type { NextAuthConfig } from "next-auth";
import type { Role } from "@/lib/constants";
import { readToken } from "@/lib/signed-token";

/** Without « Se souvenir de moi », a session ends after this long (otherwise: 30 days, maxAge below). */
const SHORT_SESSION_MS = 12 * 60 * 60 * 1000;
/** Admin sessions end after this long, whatever « Se souvenir de moi » says. */
export const ADMIN_SESSION_MS = 4 * 60 * 60 * 1000;

/**
 * Edge-safe part of the Auth.js config, used by the middleware.
 * No database access here: the role travels in the JWT.
 */
export const authConfig = {
  pages: { signIn: "/connexion" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 30 },
  // httpOnly and SameSite=Lax are Auth.js defaults; Secure (and the __Secure- prefix) whenever
  // the site is served over https, which is always the case once deployed.
  trustHost: true,
  providers: [],
  callbacks: {
    jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id as string;
        token.role = (user.role ?? "CLIENT") as Role;
        token.name = user.name;
        token.remember = user.remember ?? true;
        token.signedInAt = Date.now();
        // Admins still have to give their second factor (TOTP or backup code).
        token.mfaPending = token.role === "ADMIN";
      } else if (typeof token.signedInAt === "number") {
        const age = Date.now() - token.signedInAt;
        // Returning null deletes the session: the visitor is signed out.
        if (token.role === "ADMIN" && age > ADMIN_SESSION_MS) return null;
        if (token.remember === false && age > SHORT_SESSION_MS) return null;
      }
      // Second factor checked: the server action sends a short-lived signed proof. The update
      // endpoint is reachable from the browser, so a bare flag would not be trusted.
      const proof = readToken("mfa", (session as { mfaProof?: unknown } | undefined)?.mfaProof);
      if (trigger === "update" && proof && proof.uid === token.id) token.mfaPending = false;
      // Allow the profile form to refresh the displayed name.
      const nextName = (session as { user?: { name?: unknown } } | undefined)?.user?.name;
      if (trigger === "update" && typeof nextName === "string") {
        token.name = nextName;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;
      session.user.mfaPending = token.mfaPending === true;
      if (token.name) session.user.name = token.name;
      return session;
    },
  },
} satisfies NextAuthConfig;
