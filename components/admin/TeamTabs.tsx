import Link from "next/link";

/** The two tabs of /admin/utilisateurs. */
export function UserTabs({ current, clients, team }: { current: "clients" | "team"; clients: number; team: number }) {
  const tabs = [
    { id: "clients" as const, href: "/admin/utilisateurs", label: "Clients", n: clients },
    { id: "team" as const, href: "/admin/utilisateurs/equipe", label: "Équipe", n: team },
  ];
  return (
    <nav aria-label="Utilisateurs" className="flex gap-2 border-b border-rule">
      {tabs.map((t) => (
        <Link
          key={t.id}
          href={t.href}
          aria-current={current === t.id ? "page" : undefined}
          className={`-mb-px inline-flex min-h-11 items-center gap-2 border-b-4 px-4 text-sm transition-colors ${current === t.id ? "border-blue-deep font-semibold text-blue-deep" : "border-transparent text-ink/75 hover:text-ink"}`}
        >
          {t.label}
          <span className="rounded-full bg-blue-deep/10 px-2 py-0.5 text-xs text-blue-deep">{t.n}</span>
        </Link>
      ))}
    </nav>
  );
}
