"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { localePath } from "@/lib/site";
import { LOCALES, type Locale } from "@/lib/constants";
import { safeCallbackUrl, signInSchema, signUpSchema, type SignInInput, type SignUpInput } from "@/lib/validators";

type Result = { error?: "invalidCredentials" | "emailTaken" | "invalid" };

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
  const loc = normalizeLocale(locale);
  const redirectTo = safeCallbackUrl(callbackUrl, await defaultDestination(parsed.data.email, loc));
  try {
    await signIn("credentials", { ...parsed.data, redirectTo });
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
    await signIn("credentials", { email, password, redirectTo: safeCallbackUrl(callbackUrl, localePath(loc, "/compte")) });
  } catch (err) {
    if (err instanceof AuthError) return { error: "invalidCredentials" };
    throw err;
  }
  return {};
}

export async function signOutAction(locale: string) {
  await signOut({ redirectTo: localePath(normalizeLocale(locale), "/") });
}
