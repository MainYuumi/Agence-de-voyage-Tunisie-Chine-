"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type Result = { ok: boolean; error?: string };

/** Delete with an explicit confirmation step. `action` is a server action bound to the row id. */
export function DeleteButton({ action, label = "Supprimer", redirectTo }: { action: () => Promise<Result>; label?: string; redirectTo?: string }) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (!asking) {
    return (
      <button type="button" className="text-sm text-danger hover:underline" onClick={() => setAsking(true)}>
        {label}
      </button>
    );
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-3 text-sm">
      <span>Confirmer ?</span>
      <button
        type="button"
        disabled={pending}
        className="text-danger underline"
        onClick={() =>
          startTransition(async () => {
            const res = await action();
            if (res.ok) {
              if (redirectTo) router.push(redirectTo);
              else router.refresh();
            } else setError(res.error ?? "Erreur");
          })
        }
      >
        Oui, supprimer
      </button>
      <button type="button" className="text-muted underline" onClick={() => setAsking(false)}>
        Non
      </button>
      {error ? (
        <span role="alert" className="basis-full text-danger">
          {error}
        </span>
      ) : null}
    </span>
  );
}

export function PublishToggle({ published, action }: { published: boolean; action: (next: boolean) => Promise<Result> }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      aria-pressed={published}
      onClick={() =>
        startTransition(async () => {
          await action(!published);
          router.refresh();
        })
      }
      className={`border px-2 py-0.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] disabled:opacity-50 ${
        published ? "border-ok/40 text-ok" : "border-rule text-muted"
      }`}
      title={published ? "Cliquer pour repasser en brouillon" : "Cliquer pour publier"}
    >
      {published ? "Publié" : "Brouillon"}
    </button>
  );
}
