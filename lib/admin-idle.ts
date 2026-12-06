import { ADMIN_IDLE_MS, ADMIN_IDLE_WARNING_MS } from "@/lib/admin-session-limits";

export type IdleState = { phase: "active" } | { phase: "warning"; secondsLeft: number } | { phase: "expired" };

/** What the open admin page shows: nothing, the warning with its countdown, or the end of the session. */
export function idleState(now: number, lastActivity: number, endsAt?: number): IdleState {
  if (endsAt !== undefined && now >= endsAt) return { phase: "expired" };
  const idle = now - lastActivity;
  if (idle >= ADMIN_IDLE_MS) return { phase: "expired" };
  if (idle >= ADMIN_IDLE_MS - ADMIN_IDLE_WARNING_MS) return { phase: "warning", secondsLeft: Math.ceil((ADMIN_IDLE_MS - idle) / 1000) };
  return { phase: "active" };
}
