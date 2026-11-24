"use client";

import { useEffect, useState } from "react";
import NextLink from "next/link";
import { Menu, X } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { LanguageSwitcher } from "./LanguageSwitcher";

type Props = {
  locale: string;
  links: { href: string; label: string }[];
  user: { name: string; isAdmin: boolean } | null;
  labels: Record<"account" | "signIn" | "admin" | "menu" | "close" | "language" | "primary", string>;
};

export function HeaderClient({ locale, links, user, labels }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    // No backdrop-filter / filter / transform on the header: any of them makes it the
    // containing block of the fixed mobile menu, which then collapses to the header's height.
    <header
      className={`sticky top-0 z-50 bg-sand transition-[border-color] duration-300 ${
        scrolled ? "border-b border-rule" : "border-b border-transparent"
      }`}
    >
      <div className="container-x flex h-16 items-center justify-between gap-6 md:h-20">
        <Link href="/" className="group flex items-baseline gap-3" aria-label="Jasmin Secret · 茉莉秘境">
          <span className="font-serif text-[1.6rem] leading-none tracking-tight md:text-[1.85rem]">Jasmin Secret</span>
          <span className="hidden font-serif text-sm text-muted sm:inline lg:hidden xl:inline">茉莉秘境</span>
        </Link>

        <nav aria-label={labels.primary} className="hidden lg:block">
          <ul className="flex items-center gap-5 whitespace-nowrap text-[0.9rem] xl:gap-8">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="link-quiet" aria-current={isActive(l.href) ? "page" : undefined}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-4 whitespace-nowrap lg:flex xl:gap-6">
          <LanguageSwitcher locale={locale} label={labels.language} />
          <span aria-hidden className="h-4 w-px bg-rule" />
          {user?.isAdmin ? (
            <NextLink href="/admin" className="link-quiet text-[0.9rem]">
                {labels.admin}
              </NextLink>
          ) : null}
          <Link href={user ? "/compte" : "/connexion"} className="link-quiet text-[0.9rem]">
            {user ? labels.account : labels.signIn}
          </Link>
        </div>

        <button
          type="button"
          className="-mr-2 inline-flex h-11 w-11 items-center justify-center lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? labels.close : labels.menu}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={22} strokeWidth={1.25} /> : <Menu size={22} strokeWidth={1.25} />}
        </button>
      </div>

      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-x-0 bottom-0 top-16 overflow-y-auto border-t border-rule bg-sand md:top-20 lg:hidden"
      >
        <nav aria-label={labels.primary} className="container-x flex min-h-full flex-col justify-between py-10">
          <ol className="space-y-1">
            {links.map((l, i) => (
              <li key={l.href} className="border-b border-rule">
                <Link
                  href={l.href}
                  className="flex items-baseline gap-5 py-4"
                  aria-current={isActive(l.href) ? "page" : undefined}
                >
                  <span className="index-num w-6">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-serif text-3xl">{l.label}</span>
                </Link>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-6">
            <LanguageSwitcher locale={locale} label={labels.language} />
            <div className="flex gap-6 text-sm">
              {user?.isAdmin ? (
                <NextLink href="/admin" className="link-line">
                {labels.admin}
              </NextLink>
              ) : null}
              <Link href={user ? "/compte" : "/connexion"} className="link-line">
                {user ? labels.account : labels.signIn}
              </Link>
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}
