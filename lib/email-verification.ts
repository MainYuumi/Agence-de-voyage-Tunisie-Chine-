import "server-only";
import { prisma } from "./prisma";
import { readToken, signToken } from "./signed-token";
import { sendMail } from "./mail";
import { verifyEmailEmail } from "./emails";
import { SITE_URL, localePath } from "./site";

/**
 * Email address check at sign-up: a signed link (no table), valid 24 hours, bound to the
 * account and to the address it was sent to. Following it again later does no harm.
 */
const TTL_MS = 24 * 60 * 60 * 1000;
const PURPOSE = "verify-email";

export async function sendVerificationEmail(user: { id: string; email: string; name: string }, locale: string, callbackUrl?: string): Promise<void> {
  const token = signToken(PURPOSE, { uid: user.id, email: user.email }, TTL_MS);
  const params = new URLSearchParams({ token });
  if (callbackUrl) params.set("callbackUrl", callbackUrl);
  const url = `${SITE_URL}${localePath(locale, "/verifier-email")}?${params}`;
  await sendMail(verifyEmailEmail({ locale, to: user.email, name: user.name, url }));
}

/** Marks the address as verified. Null when the link is altered, expired or for another address. */
export async function confirmEmail(token: string): Promise<{ id: string; email: string } | null> {
  const data = readToken(PURPOSE, token);
  if (!data || typeof data.uid !== "string" || typeof data.email !== "string") return null;
  const user = await prisma.user.findUnique({ where: { id: data.uid }, select: { id: true, email: true, emailVerified: true } });
  if (!user || user.email !== data.email) return null;
  if (!user.emailVerified) await prisma.user.update({ where: { id: user.id }, data: { emailVerified: new Date() } });
  return { id: user.id, email: user.email };
}
