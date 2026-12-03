import "server-only";
import { redirect } from "next/navigation";
import type { Session } from "next-auth";
import { auth } from "@/auth";
import { prisma } from "./prisma";

/**
 * Second line of defence behind the middleware (which only reads the JWT):
 * every admin page and action re-checks the role in the database, so removing
 * the ADMIN role takes effect immediately, and requires the second factor
 * (TOTP set up and checked for this session).
 */
async function currentAdmin() {
  const session = await auth();
  if (!session?.user) return { session: null, isAdmin: false, totpEnabled: false };
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true, totpEnabledAt: true } });
  return { session, isAdmin: user?.role === "ADMIN", totpEnabled: Boolean(user?.totpEnabledAt) };
}

const secondFactorDone = (session: Session, totpEnabled: boolean) => totpEnabled && !session.user.mfaPending;

export async function requireAdminPage() {
  const { session, isAdmin, totpEnabled } = await currentAdmin();
  if (!session) redirect("/connexion?callbackUrl=/admin");
  if (!isAdmin) redirect("/");
  if (!secondFactorDone(session, totpEnabled)) redirect("/admin/2fa");
  return session;
}

/**
 * The /admin/2fa page: an admin who gave the password. Says whether the second factor
 * still has to be set up or checked; an admin already through goes to the dashboard.
 */
export async function requireAdminPasswordStep(): Promise<{ session: Session; mode: "setup" | "verify" }> {
  const { session, isAdmin, totpEnabled } = await currentAdmin();
  if (!session) redirect("/connexion?callbackUrl=/admin");
  if (!isAdmin) redirect("/");
  if (secondFactorDone(session, totpEnabled)) redirect("/admin");
  return { session, mode: totpEnabled ? "verify" : "setup" };
}

export class ForbiddenError extends Error {
  constructor() {
    super("Forbidden");
  }
}

export async function requireAdminAction() {
  const { session, isAdmin, totpEnabled } = await currentAdmin();
  if (!session || !isAdmin || !secondFactorDone(session, totpEnabled)) throw new ForbiddenError();
  return session;
}
