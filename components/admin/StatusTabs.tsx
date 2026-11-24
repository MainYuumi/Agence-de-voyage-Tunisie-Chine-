import Link from "next/link";

/** Filter tabs: all / new / handled, as plain links. */
export function StatusTabs({ base, current, counts }: { base: string; current?: string; counts: { all: number; NEW: number; HANDLED: number } }) {
  const tabs = [
    { key: undefined, label: "Tous", n: counts.all },
    { key: "NEW", label: "Non traités", n: counts.NEW },
    { key: "HANDLED", label: "Traités", n: counts.HANDLED },
  ];
  return (
    <nav aria-label="Filtrer par statut">
      <ul className="flex gap-6 border-b border-rule text-sm">
        {tabs.map((t) => {
          const active = current === t.key;
          return (
            <li key={t.label}>
              <Link
                href={t.key ? `${base}?status=${t.key}` : base}
                aria-current={active ? "page" : undefined}
                className={`-mb-px inline-block border-b py-3 ${active ? "border-ink" : "border-transparent text-muted hover:text-ink"}`}
              >
                {t.label} <span className="text-muted">({t.n})</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
