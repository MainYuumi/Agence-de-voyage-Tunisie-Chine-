"use server";

import { requireAdminAction } from "@/lib/admin";
import { updateAdminSession } from "@/lib/admin-session";
import { signToken } from "@/lib/signed-token";

/**
 * Reported by the open admin page while the admin works, and by « Rester connectée »: restarts the 30 minutes
 * of inactivity. Refused (Forbidden) once the session has ended, so it can never revive one.
 */
export async function touchAdminSession(): Promise<{ ok: true }> {
  const session = await requireAdminAction();
  await updateAdminSession({ activityProof: signToken("activity", { uid: session.user.id }, 60_000) });
  return { ok: true };
}
