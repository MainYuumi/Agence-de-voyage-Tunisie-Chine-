"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";

/** The signed-in visitor, as far as public pages need to know (no database, read from the session cookie). */
export type Visitor = { id: string; name: string; isAdmin: boolean } | null;

/** `undefined` while the session is being read. */
const VisitorContext = createContext<Visitor | undefined>(undefined);

/**
 * Public pages are built once and cached, so they cannot know who is looking at them.
 * The session is read in the browser instead (tiny JSON, no database), again after each
 * navigation so that signing in or out is reflected without a reload.
 */
export function VisitorProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [visitor, setVisitor] = useState<Visitor | undefined>(undefined);

  useEffect(() => {
    let live = true;
    fetch("/api/auth/session", { credentials: "same-origin", cache: "no-store" })
      .then((res) => (res.ok ? res.json() : {}))
      .then((s: { user?: { id?: string; name?: string | null; role?: string; mfaPending?: boolean } }) => {
        if (live) setVisitor(s?.user?.id && !s.user.mfaPending ? { id: s.user.id, name: s.user.name ?? "", isAdmin: s.user.role === "ADMIN" } : null);
      })
      .catch(() => live && setVisitor(null));
    return () => {
      live = false;
    };
  }, [pathname]);

  return <VisitorContext.Provider value={visitor}>{children}</VisitorContext.Provider>;
}

export function useVisitor(): Visitor | undefined {
  return useContext(VisitorContext);
}
