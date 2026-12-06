"use client";

import { Link, usePathname } from "@/i18n/navigation";

/** The four sections of the account, as pills. Each is a real link (the section is in the address), reachable with Tab. */
export function AccountNav({ items, label }: { items: { href: string; label: string }[]; label: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="-mx-5 overflow-x-auto px-5 pb-2 md:mx-0 md:overflow-visible md:px-0">
      <ul className="flex min-w-max gap-2 md:min-w-0 md:flex-wrap md:justify-center md:gap-3">
        {items.map((item) => {
          const active = item.href === "/compte" ? pathname === "/compte" : pathname.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-11 items-center rounded-full border px-5 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-deep ${
                  active ? "border-blue-deep bg-blue-deep text-chaux" : "border-blue-deep/40 bg-surface text-ink hover:border-blue-deep"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
