import type { ReactNode } from "react";
import "./globals.css";

// The <html> element is rendered by app/[locale]/layout.tsx (public site)
// and app/admin/layout.tsx (back office), each with its own language.
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
