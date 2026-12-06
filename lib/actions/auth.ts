"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { signIn, signOut } from "@/auth";
import { makeSessionCookieTemporary } from "@/lib/admin-session";
import { prisma } from "@/lib/prisma";
import { SITE_URL, localePath } from "@/lib/site";
import { sendMail } from "@/lib/mail";
import { passwordResetEmail } from "@/lib/emails";
import { createResetToken, verifyResetToken } from "@/lib/password-reset";
import { sendVerificationEmail } from "@/lib/email-verification";
import { verifyTurnstile } from "@/lib/turnstile";
import { audit } from "@/lib/audit";
import {
  clearHits,
  clientIp,
  isRateLimited,
  LOGIN_FAIL_LIMIT,
  MAIL_ADDRESS_LIMIT,
  MAIL_IP_LIMIT,
  recordHit,
  SIGNUP_LIMIT,
  type Limit,
} from "@/lib/rate-limit";
import type { SignInCode } from "@/auth";
import { LOCALES, type Locale } from "@/lib/constants";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  safeCallbackUrl,
  signInSchema,
  signUpSchema,
  type ForgotPasswordInput,
  type ResetPasswordInput,
  type SignInInput,
  type SignUpInput,
} from "@/lib/validators";

/**
 * Errors the forms explain. `captcha`: Turnstile refused; `rateLimited`: too many attempts from
 * this connection; `locked`: 5 wrong passwords for this address in 15 minutes; `unverified`:
 * the address was never confirmed (the form then offers to send the link again).
 */
type Result = {
  error?: "invalidCredentials" | "emailTaken" | "invalid" | "invalidToken" | "captcha" | "rateLimited" | "locked" | "unverified";
};

const SIGN_IN_ERRORS: Record<SignInCode, NonNullable<Result["error"]>> = {
  invalid: "invalidCredentials",
  captcha: "captcha",
  rate_limited: "rateLimited",
  locked: "locked",
  unverified: "unverified",
};

function normalizeLocale(locale: string): Locale {
  return (LOCALES as readonly string[]).includes(locale) ? (locale as Locale) : "zh";
}

/**
 * Where to go after the password. An admin always lands on the second step (/admin/2fa, which then
 * opens /admin): the redirect is rendered inside the action's response, without the middleware,
 * so sending them to /admin would show the second step under the /admin address.
 */
async function destination(email: string, locale: Locale, callbackUrl: string | undefined): Promise<string> {
  const user = await prisma.user.findUnique({ where: { email }, select: { role: true } });
  const target = safeCallbackUrl(callbackUrl, user?.role === "ADMIN" ? "/admin" : localePath(locale, "/compte"));
  return user?.role === "ADMIN" && (target === "/admin" || target.startsWith("/admin/")) ? "/admin/2fa" : target;
}

/**
 * On success Auth.js throws a redirect, which Next.js turns into navigation.
 * Turnstile, attempt limits and the lockout are enforced in `authorize` (auth.ts).
 */
export async function signInAction(input: SignInInput, callbackUrl: string | undefined, locale: string, turnstileToken?: string): Promise<Result> {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) return { error: "invalid" };
  const { email, password, remember } = parsed.data;
  const loc = normalizeLocale(locale);
  const redirectTo = await destination(email, loc, callbackUrl);
  try {
    await signIn("credentials", { email, password, remember: remember ? "1" : "0", turnstileToken: turnstileToken ?? "", redirectTo });
  } catch (err) {
    if (err instanceof AuthError) {
      const code = (err as { code?: string }).code as SignInCode | undefined;
      return { error: (code && SIGN_IN_ERRORS[code]) || "invalidCredentials" };
    }
    // Success: Auth.js redirects. An admin's session cookie ends with the browser (« Se souvenir de moi » is ignored).
    if (isRedirectError(err)) {
      const who = await prisma.user.findUnique({ where: { email }, select: { role: true } });
      if (who?.role === "ADMIN") await makeSessionCookieTemporary();
    }
    throw err;
  }
  return {};
}

/** Turnstile, then `limit` for this IP. */
async function checkHuman(turnstileToken: string | undefined, limit: Limit): Promise<{ ip: string } | { error: "captcha" | "rateLimited" }> {
  const ip = await clientIp();
  if (!(await verifyTurnstile(turnstileToken, ip))) return { error: "captcha" };
  if (await isRateLimited(limit, ip)) return { error: "rateLimited" };
  await recordHit(limit.scope, ip);
  return { ip };
}

/**
 * Creates a CLIENT account (never an admin: those come from `npm run admin:create`), then sends
 * the confirmation link. No sign-in until the address is confirmed.
 */
export async function signUpAction(input: SignUpInput, callbackUrl: string | undefined, locale: string, turnstileToken?: string): Promise<Result & { sent?: boolean }> {
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) return { error: "invalid" };
  const human = await checkHuman(turnstileToken, SIGNUP_LIMIT);
  if ("error" in human) return { error: human.error };
  const { name, email, password } = parsed.data;
  const loc = normalizeLocale(locale);

  const exists = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (exists) return { error: "emailTaken" };

  const user = await prisma.user.create({
    data: { name, email, role: "CLIENT", passwordHash: await bcrypt.hash(password, 10), preferredLocale: loc },
    select: { id: true, email: true, name: true },
  });
  await sendVerificationEmail(user, loc, safeCallbackUrl(callbackUrl, "") || undefined);
  return { sent: true };
}

/**
 * Account emails (password reset, confirmation link): 5 per hour per IP (said to the visitor)
 * and 3 per hour per address (silent, so that the answer never tells whether an account exists).
 */
async function accountMailAllowed(email: string, turnstileToken: string | undefined): Promise<"ok" | "silent" | "captcha" | "rateLimited"> {
  const human = await checkHuman(turnstileToken, MAIL_IP_LIMIT);
  if ("error" in human) return human.error;
  if (await isRateLimited(MAIL_ADDRESS_LIMIT, email)) return "silent";
  await recordHit(MAIL_ADDRESS_LIMIT.scope, email);
  return "ok";
}

/**
 * Sends a reset link if an account exists. The answer is the same either way,
 * so the form never tells whether an address has an account.
 */
export async function requestPasswordResetAction(input: ForgotPasswordInput, locale: string, turnstileToken?: string): Promise<{ ok: boolean; error?: "captcha" | "rateLimited" }> {
  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) return { ok: false };
  const allowed = await accountMailAllowed(parsed.data.email, turnstileToken);
  if (allowed === "captcha" || allowed === "rateLimited") return { ok: false, error: allowed };
  const loc = normalizeLocale(locale);
  const user = await prisma.user.findUnique({ where: { email: parsed.data.email }, select: { id: true, name: true, email: true, passwordHash: true } });
  if (user && allowed === "ok") {
    const url = `${SITE_URL}${localePath(loc, "/mot-de-passe-oublie/nouveau")}?token=${encodeURIComponent(createResetToken(user))}`;
    await sendMail(passwordResetEmail({ locale: loc, to: user.email, name: user.name ?? user.email, url }));
  }
  return { ok: true };
}

/** Sends the confirmation link again to an account that is not confirmed yet; same answer otherwise. */
export async function resendVerificationAction(email: string, locale: string, turnstileToken?: string): Promise<{ ok: boolean; error?: "captcha" | "rateLimited" }> {
  const parsed = forgotPasswordSchema.safeParse({ email });
  if (!parsed.success) return { ok: false };
  const allowed = await accountMailAllowed(parsed.data.email, turnstileToken);
  if (allowed === "captcha" || allowed === "rateLimited") return { ok: false, error: allowed };
  const user = await prisma.user.findUnique({ where: { email: parsed.data.email }, select: { id: true, email: true, name: true, emailVerified: true } });
  if (user && !user.emailVerified && allowed === "ok") await sendVerificationEmail(user, normalizeLocale(locale));
  return { ok: true };
}

/** Sets the new password, then sends the visitor to the sign-in page with a confirmation. */
export async function resetPasswordAction(input: ResetPasswordInput, locale: string): Promise<Result> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) return { error: "invalid" };
  const user = await verifyResetToken(parsed.data.token);
  if (!user) return { error: "invalidToken" };
  // The link proves the inbox is theirs: the address counts as confirmed, and the lockout is lifted.
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(parsed.data.password, 10), emailVerified: new Date() },
    select: { email: true, role: true },
  });
  await clearHits(LOGIN_FAIL_LIMIT.scope, updated.email);
  if (updated.role === "ADMIN") await audit({ id: user.id, email: updated.email }, "auth.password.reset");
  redirect(`${localePath(normalizeLocale(locale), "/connexion")}?reset=1`);
}

export async function signOutAction(locale: string) {
  await signOut({ redirectTo: localePath(normalizeLocale(locale), "/") });
}
