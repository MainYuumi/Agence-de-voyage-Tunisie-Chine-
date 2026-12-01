import type { NextAuthConfig } from "next-auth";
import type { Role } from "@/lib/constants";

/** Without « Se souvenir de moi », a session ends after this long (otherwise: 30 days, maxAge below). */
const SHORT_SESSION_MS = 12 * 60 * 60 * 1000;

/**
 * Edge-safe part of the Auth.js config, used by the middleware.
 * No database access here: the role travels in the JWT.
 */
export const authConfig = {
  pages: { signIn: "/connexion" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 30 },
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
      } else if (token.remember === false && typeof token.signedInAt === "number" && Date.now() - token.signedInAt > SHORT_SESSION_MS) {
        // Returning null deletes the session: the visitor is signed out.
        return null;
      }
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
      if (token.name) session.user.name = token.name;
      return session;
    },
  },
} satisfies NextAuthConfig;
