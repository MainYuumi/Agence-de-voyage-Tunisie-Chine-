"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { MailPlus, ShieldCheck, Trash2, X } from "lucide-react";
import { confirmReverification, inviteAdmin, removeAdmin, revokeInvitation, startReverification, type TeamResult } from "@/lib/actions/team";
/** Same rule as lib/admin-team.ts (not imported: that module uses node:crypto). */
const sameEmail = (typed: string, email: string) => typed.trim().toLowerCase() === email.trim().toLowerCase();

type Run = (action: () => Promise<TeamResult>) => Promise<TeamResult>;
const Ctx = createContext<Run | null>(null);
/** Pending flag around an async handler. Not a React transition: a server action started inside a pending transition waits for it, and the re-verification dialog is a second action that must run meanwhile. */
function useBusy(): [boolean, (job: () => Promise<void>) => void] {
  const [busy, setBusy] = useState(false);
  return [busy, (job) => { setBusy(true); void job().finally(() => setBusy(false)); }];
}
const useRun = () => {
  const run = useContext(Ctx);
  if (!run) throw new Error("TeamProvider manquant");
  return run;
};

const MESSAGES: Record<string, string> = {
  email: "Adresse email invalide.",
  exists: "Cette adresse a déjà un compte.",
  rateLimited: "Trop d’invitations envoyées. Réessayez dans une heure.",
  self: "Vous ne pouvez pas vous retirer vous-même.",
  confirm: "L’adresse saisie ne correspond pas.",
  notFound: "Introuvable (déjà retiré ?).",
  reverify: "Vérification requise.",
};

/**
 * Team actions ask for the second factor again when the last check is older than 10 minutes: the server answers
 * `reverify`, this provider shows the code box, then replays the action.
 */
export function TeamProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<{ retry: () => void; cancel: () => void } | null>(null);
  const run: Run = useCallback(
    (action) =>
      new Promise<TeamResult>((resolve) => {
        const attempt = async () => {
          const res = await action();
          if (res.ok || res.error !== "reverify") return resolve(res);
          setOpen({
            retry: () => {
              setOpen(null);
              void attempt();
            },
            cancel: () => {
              setOpen(null);
              resolve({ ok: false, error: "reverify" });
            },
          });
        };
        void attempt();
      }),
    [],
  );
  return (
    <Ctx.Provider value={run}>
      {children}
      {open ? <ReverifyDialog onDone={open.retry} onCancel={open.cancel} /> : null}
    </Ctx.Provider>
  );
}

function ReverifyDialog({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const [method, setMethod] = useState<"email" | "totp" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [pending, startTransition] = useTransition();
  const input = useRef<HTMLInputElement>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    startTransition(async () => {
      const res = await startReverification();
      if (res.ok) setMethod(res.method);
      else setError(res.error === "tooSoon" ? "Un code vient d’être envoyé : patientez une minute avant d’en demander un autre." : "Trop de codes envoyés : réessayez plus tard.");
    });
  }, []);
  useEffect(() => {
    input.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onCancel]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await confirmReverification(code);
      if (res.ok) return onDone();
      setError(res.error === "locked" ? "Trop d’essais : réessayez dans quelques minutes." : res.error === "expired" || res.error === "exhausted" ? "Ce code n’est plus valable : fermez et recommencez." : "Code incorrect.");
    });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink/50" onClick={onCancel} aria-hidden />
      <form onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="reverify-title" className="relative w-full max-w-md border border-blue-deep bg-surface p-6 shadow-xl">
        <button type="button" onClick={onCancel} aria-label="Fermer" className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center">
          <X size={20} strokeWidth={1.5} aria-hidden />
        </button>
        <ShieldCheck size={28} strokeWidth={1.25} aria-hidden className="text-blue-deep" />
        <h2 id="reverify-title" className="mt-3 font-serif text-2xl">Confirmez que c’est bien vous</h2>
        <p className="mt-2 text-sm text-muted">
          {method === "totp" ? "Saisissez le code à 6 chiffres de votre application d’authentification." : "Un code à 6 chiffres vient d’être envoyé à votre adresse email. Il est valable 10 minutes."} La dernière vérification date de plus de 10 minutes.
        </p>
        <label htmlFor="reverify-code" className="field-label mt-5">Code</label>
        <input id="reverify-code" ref={input} inputMode="numeric" autoComplete="one-time-code" maxLength={7} value={code} onChange={(e) => setCode(e.target.value)} className="field text-center font-mono text-2xl tracking-[0.3em]" />
        {error ? <p role="alert" className="field-error">{error}</p> : null}
        <button type="submit" className="btn btn-primary mt-5 w-full justify-center" disabled={pending || code.replace(/\s/g, "").length < 6}>
          {pending ? "Vérification…" : "Confirmer"}
        </button>
      </form>
    </div>
  );
}

export function InviteForm() {
  const run = useRun();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useBusy();
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setMessage(null);
        startTransition(async () => {
          const res = await run(() => inviteAdmin({ email }));
          if (res.ok) {
            setMessage({ ok: true, text: `Invitation envoyée à ${email.trim().toLowerCase()} (valable 48 h).` });
            setEmail("");
            router.refresh();
          } else setMessage({ ok: false, text: MESSAGES[res.error] ?? "Une erreur est survenue." });
        });
      }}
      className="flex flex-wrap items-end gap-4"
    >
      <div className="min-w-[16rem] flex-1">
        <label htmlFor="invite-email" className="field-label">Email de la personne à inviter</label>
        <input id="invite-email" type="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} className="field" placeholder="prenom@exemple.com" />
      </div>
      <button type="submit" className="btn btn-primary" disabled={pending || !email.trim()}>
        <MailPlus size={16} strokeWidth={1.5} aria-hidden /> {pending ? "Envoi…" : "Envoyer l’invitation"}
      </button>
      <p aria-live="polite" className={`w-full text-sm ${message?.ok ? "text-ok" : "text-danger"}`}>{message?.text ?? ""}</p>
    </form>
  );
}

export function RevokeButton({ id, email }: { id: string; email: string }) {
  const run = useRun();
  const router = useRouter();
  const [pending, startTransition] = useBusy();
  return (
    <button
      type="button"
      disabled={pending}
      aria-label={`Annuler l’invitation de ${email}`}
      className="link-line text-sm text-muted hover:text-ink disabled:opacity-50"
      onClick={() =>
        startTransition(async () => {
          await run(() => revokeInvitation(id));
          router.refresh();
        })
      }
    >
      Annuler
    </button>
  );
}

export function RemoveAdminButton({ id, email, name }: { id: string; email: string; name: string }) {
  const run = useRun();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useBusy();
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="inline-flex min-h-11 items-center gap-2 text-sm text-danger hover:underline" aria-label={`Retirer ${name} de l’équipe`}>
        <Trash2 size={16} strokeWidth={1.5} aria-hidden /> Retirer
      </button>
    );
  }
  return (
    <form
      noValidate
      className="w-full border border-danger/40 bg-danger/5 p-4 sm:max-w-sm"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        startTransition(async () => {
          const res = await run(() => removeAdmin({ id, emailConfirm: typed }));
          if (res.ok) router.refresh();
          else setError(MESSAGES[res.error] ?? "Une erreur est survenue.");
        });
      }}
    >
      <p className="text-sm">
        Retirer <strong>{name}</strong> de l’équipe ? Son compte devient un compte client, l’accès à l’administration est coupé immédiatement. Tapez <span className="break-all font-mono">{email}</span> pour confirmer.
      </p>
      <label htmlFor={`rm-${id}`} className="sr-only">Adresse email à retaper</label>
      <input id={`rm-${id}`} value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" className="field mt-3" />
      {error ? <p role="alert" className="field-error">{error}</p> : null}
      <div className="mt-3 flex gap-3">
        <button type="submit" className="btn btn-primary btn-sm" disabled={pending || !sameEmail(typed, email)}>{pending ? "…" : "Retirer de l’équipe"}</button>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => { setOpen(false); setTyped(""); setError(null); }}>Annuler</button>
      </div>
    </form>
  );
}
