"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { SITE_URL, localePath } from "@/lib/site";
import { sendMail } from "@/lib/mail";
import { passwordResetEmail } from "@/lib/emails";
import { createResetToken, verifyResetToken } from "@/lib/password-reset";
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

type Result = { error?: "invalidCredentials" | "emailTaken" | "invalid" | "invalidToken" };

function normalizeLocale(locale: string): Locale {
  return (LOCALES as readonly string[]).includes(locale) ? (locale as Locale) : "zh";
}

async function defaultDestination(email: string, locale: Locale): Promise<string> {
  const user = await prisma.user.findUnique({ where: { email }, select: { role: true } });
  return user?.role === "ADMIN" ? "/admin" : localePath(locale, "/compte");
}

/** On success Auth.js throws a redirect, which Next.js turns into navigation. */
export async function signInAction(input: SignInInput, callbackUrl: string | undefined, locale: string): Promise<Result> {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) return { error: "invalid" };
  const { email, password, remember } = parsed.data;
  const loc = normalizeLocale(locale);
  const redirectTo = safeCallbackUrl(callbackUrl, await defaultDestination(email, loc));
  try {
    await signIn("credentials", { email, password, remember: remember ? "1" : "0", redirectTo });
  } catch (err) {
    if (err instanceof AuthError) return { error: "invalidCredentials" };
    throw err;
  }
  return {};
}

export async function signUpAction(input: SignUpInput, callbackUrl: string | undefined, locale: string): Promise<Result> {
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) return { error: "invalid" };
  const { name, email, password } = parsed.data;
  const loc = normalizeLocale(locale);

  const exists = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (exists) return { error: "emailTaken" };

  await prisma.user.create({
    data: { name, email, passwordHash: await bcrypt.hash(password, 10), preferredLocale: loc },
  });

  try {
    await signIn("credentials", { email, password, remember: "1", redirectTo: safeCallbackUrl(callbackUrl, localePath(loc, "/compte")) });
  } catch (err) {
    if (err instanceof AuthError) return { error: "invalidCredentials" };
    throw err;
  }
  return {};
}

/**
 * Sends a reset link if an account exists. The answer is the same either way,
 * so the form never tells whether an address has an account.
 */
export async function requestPasswordResetAction(input: ForgotPasswordInput, locale: string): Promise<{ ok: boolean }> {
  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) return { ok: false };
  const loc = normalizeLocale(locale);
  const user = await prisma.user.findUnique({ where: { email: parsed.data.email }, select: { id: true, name: true, email: true, passwordHash: true } });
  if (user) {
    const url = `${SITE_URL}${localePath(loc, "/mot-de-passe-oublie/nouveau")}?token=${encodeURIComponent(createResetToken(user))}`;
    await sendMail(passwordResetEmail({ locale: loc, to: user.email, name: user.name ?? user.email, url }));
  }
  return { ok: true };
}

/** Sets the new password, then sends the visitor to the sign-in page with a confirmation. */
export async function resetPasswordAction(input: ResetPasswordInput, locale: string): Promise<Result> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) return { error: "invalid" };
  const user = await verifyResetToken(parsed.data.token);
  if (!user) return { error: "invalidToken" };
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(parsed.data.password, 10) } });
  redirect(`${localePath(normalizeLocale(locale), "/connexion")}?reset=1`);
}

export async function signOutAction(locale: string) {
  await signOut({ redirectTo: localePath(normalizeLocale(locale), "/") });
}
