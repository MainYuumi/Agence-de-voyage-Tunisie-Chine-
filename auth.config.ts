import type { NextAuthConfig } from "next-auth";
import type { Role } from "@/lib/constants";
import { readToken } from "@/lib/signed-token";

/** Without « Se souvenir de moi », a session ends after this long (otherwise: 30 days, maxAge below). */
const SHORT_SESSION_MS = 12 * 60 * 60 * 1000;
/** Admin sessions end after this long, even when the admin keeps working, whatever « Se souvenir de moi » says. */
export const ADMIN_SESSION_MS = 8 * 60 * 60 * 1000;
/** An admin session also ends after this long without activity (the browser reports activity: see AdminSessionGuard). */
export const ADMIN_IDLE_MS = 30 * 60 * 1000;
/** The admin is warned this long before the idle limit. */
export const ADMIN_IDLE_WARNING_MS = 2 * 60 * 1000;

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
        // « Se souvenir de moi » does not apply to admins (their cookie ends with the browser).
        token.remember = token.role === "ADMIN" ? false : (user.remember ?? true);
        token.signedInAt = Date.now();
        token.lastActiveAt = token.signedInAt;
        // Admins still have to give their second factor (TOTP or backup code).
        token.mfaPending = token.role === "ADMIN";
      } else if (typeof token.signedInAt === "number") {
        const age = Date.now() - token.signedInAt;
        // Returning null deletes the session: the visitor is signed out.
        if (token.role === "ADMIN") {
          if (age > ADMIN_SESSION_MS) return null;
          if (Date.now() - (typeof token.lastActiveAt === "number" ? token.lastActiveAt : token.signedInAt) > ADMIN_IDLE_MS) return null;
        }
        if (token.remember === false && age > SHORT_SESSION_MS) return null;
      }
      // Second factor checked: the server action sends a short-lived signed proof. The update
      // endpoint is reachable from the browser, so a bare flag would not be trusted.
      const proof = readToken("mfa", (session as { mfaProof?: unknown } | undefined)?.mfaProof);
      if (trigger === "update" && proof && proof.uid === token.id) {
        token.mfaPending = false;
        token.lastActiveAt = Date.now();
      }
      // Activity reported by the open admin page: signed too, and ignored once the session has ended (null above).
      const activity = readToken("activity", (session as { activityProof?: unknown } | undefined)?.activityProof);
      if (trigger === "update" && token.role === "ADMIN" && activity && activity.uid === token.id) token.lastActiveAt = Date.now();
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
      // The open admin page uses these to warn, then leave, at the right time.
      if (token.role === "ADMIN" && typeof token.signedInAt === "number") session.user.endsAt = token.signedInAt + ADMIN_SESSION_MS;
      return session;
    },
  },
} satisfies NextAuthConfig;
