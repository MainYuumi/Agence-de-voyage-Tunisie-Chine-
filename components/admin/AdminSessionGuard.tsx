"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { touchAdminSession } from "@/lib/actions/admin-session";
import { idleState, type IdleState } from "@/lib/admin-idle";

/** The browser tells the server about activity at most this often. */
const PING_EVERY_MS = 60_000;
const EVENTS = ["pointerdown", "keydown", "scroll", "pointermove", "touchstart"] as const;

/**
 * Admin session: after 30 minutes without activity the session ends (the server checks it too, in the
 * jwt callback). Two minutes before, a dialog offers to stay signed in; the 8-hour limit is enforced by the
 * server and followed here so that the page does not stay open on a dead session.
 */
export function AdminSessionGuard({ endsAt }: { endsAt?: number }) {
  const lastActivity = useRef(Date.now());
  const lastPing = useRef(0);
  const [state, setState] = useState<IdleState>({ phase: "active" });
  const stay = useRef<HTMLButtonElement>(null);

  const leave = useCallback(() => {
    // The server decides: an ended session is sent to the sign-in page, one kept alive by another tab stays.
    window.location.assign("/admin");
  }, []);

  const ping = useCallback(async () => {
    lastPing.current = Date.now();
    try {
      await touchAdminSession();
    } catch {
      leave();
    }
  }, [leave]);

  useEffect(() => {
    void ping();
    const onActivity = () => {
      // The dialog is answered with its button only: moving the mouse behind it does not count.
      if (idleState(Date.now(), lastActivity.current, endsAt).phase !== "active") return;
      lastActivity.current = Date.now();
      if (Date.now() - lastPing.current >= PING_EVERY_MS) void ping();
    };
    for (const e of EVENTS) window.addEventListener(e, onActivity, { passive: true });
    const tick = window.setInterval(() => {
      const next = idleState(Date.now(), lastActivity.current, endsAt);
      if (next.phase === "expired") leave();
      setState((prev) => (prev.phase === "active" && next.phase === "active" ? prev : next));
    }, 1000);
    return () => {
      for (const e of EVENTS) window.removeEventListener(e, onActivity);
      window.clearInterval(tick);
    };
  }, [ping, leave, endsAt]);

  const warning = state.phase === "warning";
  useEffect(() => {
    if (warning) stay.current?.focus();
  }, [warning]);

  if (state.phase !== "warning") return null;
  const minutes = Math.floor(state.secondsLeft / 60);
  const seconds = String(state.secondsLeft % 60).padStart(2, "0");
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/50 p-4">
      <div role="alertdialog" aria-modal="true" aria-labelledby="idle-title" aria-describedby="idle-text" className="w-full max-w-md border border-blue-deep bg-surface p-6 shadow-xl">
        <h2 id="idle-title" className="font-serif text-2xl">
          Session bientôt expirée
        </h2>
        <p id="idle-text" className="mt-3 text-sm leading-relaxed">
          Vous allez être déconnectée dans 2 minutes faute d’activité. Il reste{" "}
          <strong>
            {minutes}:{seconds}
          </strong>
          .
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            ref={stay}
            type="button"
            onClick={() => {
              lastActivity.current = Date.now();
              setState({ phase: "active" });
              void ping();
            }}
            className="btn-primary"
          >
            Rester connectée
          </button>
        </div>
      </div>
    </div>
  );
}
