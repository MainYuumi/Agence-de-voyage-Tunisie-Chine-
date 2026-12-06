"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Activity, BookOpenText, CalendarCheck, Compass, FileText, LayoutDashboard, Menu, MessageSquare, ShieldCheck, Sparkles, Users, X, type LucideIcon } from "lucide-react";

const ITEMS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/admin/reservations", label: "Réservations", icon: CalendarCheck },
  { href: "/admin/circuits", label: "Circuits", icon: Compass },
  { href: "/admin/experiences", label: "Expériences", icon: Sparkles },
  { href: "/admin/journal", label: "Journal", icon: BookOpenText },
  { href: "/admin/demandes", label: "Demandes sur-mesure", icon: FileText },
  { href: "/admin/messages", label: "Messages", icon: MessageSquare },
  { href: "/admin/utilisateurs", label: "Utilisateurs", icon: Users },
  { href: "/admin/securite", label: "Sécurité", icon: ShieldCheck },
  { href: "/admin/audit", label: "Journal d’audit", icon: Activity },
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
          {ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
            const n = badge(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-sm border-l-4 py-2.5 pl-3 pr-2 text-sm transition-colors ${
                    active ? "border-blue-deep bg-blue-deep/10 font-semibold text-blue-deep" : "border-transparent text-ink/80 hover:bg-blue-deep/5 hover:text-ink"
                  }`}
                >
                  <Icon size={18} strokeWidth={1.5} aria-hidden className="shrink-0" />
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
