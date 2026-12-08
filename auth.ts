import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { authConfig } from "./auth.config";
import { prisma } from "@/lib/prisma";
import { audit } from "@/lib/audit";
import { verifyTurnstile } from "@/lib/turnstile";
import { clearHits, countHits, ipFromHeaders, isRateLimited, LOGIN_FAIL_LIMIT, LOGIN_IP_LIMIT, recordHit } from "@/lib/rate-limit";
import type { Role } from "@/lib/constants";

const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(200),
  remember: z.enum(["0", "1"]).optional(),
  turnstileToken: z.string().max(2048).optional(),
});

/** Sign-in refusals the form explains; Auth.js passes `code` through to signIn's error. */
export type SignInCode = "invalid" | "captcha" | "rate_limited" | "locked" | "unverified";
class SignInRefused extends CredentialsSignin {
  constructor(code: SignInCode) {
    super();
    this.code = code;
  }
}

/** Compared when the address has no account, so that both cases take the same time. */
const DUMMY_HASH = bcrypt.hashSync("no account for this address", 10);

export const { handlers, auth: authAnyStep, signIn, signOut, unstable_update } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { email: {}, password: {}, remember: {}, turnstileToken: {} },
      /**
       * Every protection lives here, not in the form's server action: the Auth.js endpoint
       * (/api/auth/callback/credentials) can be called directly.
       * Order: 20 attempts per IP per 15 min → Turnstile → 5 failures per address per 15 min
       * (the address is then blocked, whether it has an account or not) → password → verified email.
       */
      async authorize(raw, request) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) throw new SignInRefused("invalid");
        const { email, password } = parsed.data;
        const ip = ipFromHeaders(request.headers);

        if (await isRateLimited(LOGIN_IP_LIMIT, ip)) throw new SignInRefused("rate_limited");
        await recordHit(LOGIN_IP_LIMIT.scope, ip);
        if (!(await verifyTurnstile(parsed.data.turnstileToken, ip))) throw new SignInRefused("captcha");
        if (await isRateLimited(LOGIN_FAIL_LIMIT, email)) throw new SignInRefused("locked");

        const user = await prisma.user.findUnique({ where: { email } });
        const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
        if (!user || !ok) {
          await recordHit(LOGIN_FAIL_LIMIT.scope, email);
          if (user?.role === "ADMIN") await audit({ id: user.id, email: user.email }, "auth.login.failed");
          const failures = await countHits(LOGIN_FAIL_LIMIT, email);
          throw new SignInRefused(failures >= LOGIN_FAIL_LIMIT.max ? "locked" : "invalid");
        }
        if (!user.emailVerified) throw new SignInRefused("unverified");

        await clearHits(LOGIN_FAIL_LIMIT.scope, email);
        await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
        if (user.role === "ADMIN") await audit({ id: user.id, email: user.email }, "auth.login.password");
        return { id: user.id, email: user.email, name: user.name, role: user.role as Role, remember: parsed.data.remember !== "0" };
      },
    }),
  ],
});

/**
 * The session of a visitor who is fully signed in. An admin who has given the password only
 * (second factor still pending) is NOT signed in here: pages, actions and the account area
 * treat them as a stranger. Only the second-step pages and the admin guards use `authAnyStep`.
 */
export async function auth() {
  const session = await authAnyStep();
  return session?.user?.mfaPending ? null : session;
}
