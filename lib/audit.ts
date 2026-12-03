import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";

/**
 * Audit trail of the back office: who (account id and email at the time), what (a dotted action
 * name such as "tour.update"), on what (target id or reference), when, plus a few details.
 * Never throws: a failed write is logged and the admin action goes on.
 */
export type Actor = { id: string; email?: string | null } | null;

export async function audit(actor: Actor, action: string, target?: string | null, details?: Prisma.InputJsonValue): Promise<void> {
  try {
    let email = actor?.email ?? null;
    if (actor && !email) email = (await prisma.user.findUnique({ where: { id: actor.id }, select: { email: true } }))?.email ?? null;
    await prisma.auditLog.create({ data: { actorId: actor?.id ?? null, actorEmail: email ?? "inconnu", action, target: target ?? null, details } });
  } catch (err) {
    console.error(JSON.stringify({ event: "audit.failed", action, message: err instanceof Error ? err.message : String(err) }));
  }
}
