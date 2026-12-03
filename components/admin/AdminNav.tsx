"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";

const ITEMS = [
  { href: "/admin", label: "Tableau de bord" },
  { href: "/admin/reservations", label: "Réservations" },
  { href: "/admin/circuits", label: "Circuits" },
  { href: "/admin/experiences", label: "Expériences" },
  { href: "/admin/journal", label: "Journal" },
  { href: "/admin/demandes", label: "Demandes sur-mesure" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/utilisateurs", label: "Utilisateurs" },
  { href: "/admin/securite", label: "Sécurité" },
  { href: "/admin/audit", label: "Journal d’audit" },
];

export function AdminNav({ counts }: { counts: { requests: number; messages: number } }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const badge = (href: string) =>
    href === "/admin/demandes" ? counts.requests : href === "/admin/messages" ? counts.messages : 0;

  return (
    <>
      <button
        type="button"
        className="inline-flex h-11 w-11 items-center justify-center lg:hidden"
        aria-expanded={open}
        aria-controls="admin-nav"
        aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X size={20} strokeWidth={1.25} /> : <Menu size={20} strokeWidth={1.25} />}
      </button>
      <nav id="admin-nav" aria-label="Administration" className={`${open ? "block" : "hidden"} w-full lg:mt-10 lg:block`}>
        <ul className="space-y-1 py-4 lg:py-0">
          {ITEMS.map((item, i) => {
            const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
            const n = badge(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-baseline gap-3 border-l-2 py-2 pl-4 text-sm transition-colors ${
                    active ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"
                  }`}
                >
                  <span className="index-num w-5 text-xs">{String(i + 1).padStart(2, "0")}</span>
                  <span className="flex-1">{item.label}</span>
                  {n > 0 ? (
                    <span className="mr-2 border border-sea/40 px-1.5 text-[0.65rem] text-sea" aria-label={`${n} non traité(s)`}>
                      {n}
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
