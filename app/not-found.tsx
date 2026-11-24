import Link from "next/link";
import { fontVariables } from "@/lib/fonts";

// Fallback for paths outside the locale tree (rare: the middleware localizes almost everything).
export default function RootNotFound() {
  return (
    <html lang="zh-Hans" className={fontVariables}>
      <body className="min-h-screen bg-sand text-ink">
        <main className="container-x py-24">
          <p className="eyebrow">404</p>
          <h1 className="display-lg mt-5">页面不存在 · Page introuvable · Page not found</h1>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link href="/" className="btn btn-primary">
              首页
            </Link>
            <Link href="/fr" className="btn btn-outline">
              Accueil
            </Link>
            <Link href="/en" className="btn btn-outline">
              Home
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
