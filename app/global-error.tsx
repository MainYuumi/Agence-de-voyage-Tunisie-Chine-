"use client";

import { useEffect } from "react";
import { reportClientError } from "@/lib/report-error";

// Last-resort boundary when the root layout itself fails. No i18n context here.
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => reportClientError(error), [error]);
  return (
    <html lang="zh-Hans">
      <body style={{ margin: 0, background: "#FBFCFD", color: "#0E2238", fontFamily: "system-ui, sans-serif" }}>
        <main style={{ maxWidth: 720, margin: "0 auto", padding: "96px 20px" }}>
          <p style={{ fontSize: 12, letterSpacing: "0.2em", textTransform: "uppercase", color: "#4B6584" }}>Erreur · 错误 · Error</p>
          <h1 style={{ fontFamily: "Georgia, serif", fontWeight: 400, fontSize: 40, lineHeight: 1.1 }}>
            出了点问题。Quelque chose s’est mal passé. Something went wrong.
          </h1>
          <button
            type="button"
            onClick={reset}
            style={{ marginTop: 32, padding: "14px 24px", background: "#0E2238", color: "#F1F5F9", border: 0, cursor: "pointer" }}
          >
            重试 · Réessayer · Try again
          </button>
        </main>
      </body>
    </html>
  );
}
