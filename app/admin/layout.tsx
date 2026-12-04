import type { Metadata } from "next";
import type { ReactNode } from "react";
import { fontVariablesFor } from "@/lib/fonts";

export const metadata: Metadata = {
  title: { default: "Administration · Jasmin Secret", template: "%s · Administration Jasmin Secret" },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Root of the back office: the document only. The admin space itself, (espace)/layout.tsx,
 * checks the role and the second factor; /admin/2fa (code, first setup) sits outside it.
 */
export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={`${fontVariablesFor("fr")} admin-root scroll-pt-44`} data-scroll-behavior="smooth">
      <body className="min-h-screen bg-sand text-ink">{children}</body>
    </html>
  );
}
