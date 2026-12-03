import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { fontVariablesFor } from "@/lib/fonts";
import { requireAdminPage } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { signOut } from "@/auth";
import { AdminNav } from "@/components/admin/AdminNav";

export const metadata: Metadata = {
  title: { default: "Administration · Jasmin Secret", template: "%s · Administration Jasmin Secret" },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await requireAdminPage();
  const [requests, messages] = await Promise.all([
    prisma.customRequest.count({ where: { status: "NEW" } }),
    prisma.contactMessage.count({ where: { status: "NEW" } }),
  ]);

  async function logout() {
    "use server";
    await signOut({ redirectTo: "/" });
  }

  return (
    <html lang="fr" className={`${fontVariablesFor("fr")} admin-root scroll-pt-44`} data-scroll-behavior="smooth">
      <body className="min-h-screen bg-sand text-ink">
        <a href="#admin-main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-ink focus:px-4 focus:py-3 focus:text-surface">
          Aller au contenu
        </a>
        <div className="lg:grid lg:min-h-screen lg:grid-cols-[16rem_1fr]">
          <aside className="border-b border-rule bg-surface px-5 py-4 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-b-0 lg:border-r lg:py-8">
            <div className="flex flex-wrap items-center justify-between lg:block">
              <Link href="/admin" className="block">
                <span className="font-serif text-2xl leading-none">Jasmin Secret</span>
                <span className="caption mt-1 block">Administration</span>
              </Link>
              <AdminNav counts={{ requests, messages }} />
            </div>
            <div className="mt-10 hidden space-y-3 border-t border-rule pt-6 text-sm lg:block">
              <p className="text-muted">{session.user.name}</p>
              <Link href="/fr" className="link-quiet block">
                Voir le site
              </Link>
              <form action={logout}>
                <button type="submit" className="link-quiet">
                  Se déconnecter
                </button>
              </form>
            </div>
          </aside>
          <main id="admin-main" className="min-w-0 px-5 py-8 md:px-10 md:py-12">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
