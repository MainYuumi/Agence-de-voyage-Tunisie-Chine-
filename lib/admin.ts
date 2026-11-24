import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "./prisma";

/**
 * Second line of defence behind the middleware (which only reads the JWT):
 * every admin page and action re-checks the role in the database, so removing
 * the ADMIN role takes effect immediately.
 */
async function currentAdmin() {
  const session = await auth();
  if (!session?.user) return { session: null, isAdmin: false };
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true } });
  return { session, isAdmin: user?.role === "ADMIN" };
}

export async function requireAdminPage() {
  const { session, isAdmin } = await currentAdmin();
  if (!session) redirect("/connexion?callbackUrl=/admin");
  if (!isAdmin) redirect("/");
  return session;
}

export class ForbiddenError extends Error {
  constructor() {
    super("Forbidden");
  }
}

export async function requireAdminAction() {
  const { session, isAdmin } = await currentAdmin();
  if (!session || !isAdmin) throw new ForbiddenError();
  return session;
}
