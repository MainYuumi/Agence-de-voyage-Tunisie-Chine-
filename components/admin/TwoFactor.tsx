"use client";

import { useState, useTransition } from "react";
import { useEffect } from "react";
import { confirmTotpSetup, finishTotpSetup, regenerateBackupCodes, resendLoginCode, verifySecondFactor } from "@/lib/actions/two-factor";

const ERRORS = {
  invalid: "Code incorrect. Vérifiez l’heure de votre téléphone et saisissez le code affiché maintenant.",
  locked: "Trop de codes incorrects. Par sécurité, réessayez dans 15 minutes.",
  expired: "Ce code a expiré ou a déjà servi. Demandez-en un nouveau.",
  exhausted: "Trop d’essais avec ce code : il est annulé. Demandez-en un nouveau.",
} as const;

const EMAIL_ERRORS = { ...ERRORS, invalid: "Code incorrect. Vérifiez le dernier email reçu : seul le code le plus récent est valable." } as const;

/** One-time code field (6 digits, or a backup code when `backup`). */
function CodeField({ id, label, backup, value, onChange }: { id: string; label: string; backup?: boolean; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <input
        id={id}
        className="field mt-2 font-mono text-lg tracking-[0.3em]"
        inputMode={backup ? "text" : "numeric"}
        autoComplete="one-time-code"
        autoCapitalize="characters"
        spellCheck={false}
        maxLength={backup ? 9 : 6}
        pattern={backup ? undefined : "[0-9]{6}"}
        placeholder={backup ? "XXXX-XXXX" : "123456"}
        required
        value={value}
        onChange={(e) => onChange(backup ? e.target.value.toUpperCase() : e.target.value.replace(/\D/g, ""))}
      />
    </div>
  );
}

/** The ten backup codes, shown once, with a download. */
export function BackupCodes({ codes, onDone, doneLabel }: { codes: string[]; onDone?: () => void; doneLabel?: string }) {
  const download = () => {
    const blob = new Blob([`Jasmin Secret · codes de secours (chacun ne sert qu'une fois)\n\n${codes.join("\n")}\n`], { type: "text/plain" });
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "jasmin-secret-codes-de-secours.txt" });
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <div className="mt-6 space-y-5" role="status">
      <p className="text-sm leading-relaxed">
        Voici vos <strong>codes de secours</strong>. Chacun remplace une fois le code de l’application, si vous perdez votre téléphone. Ils ne
        seront plus affichés : enregistrez-les maintenant dans un endroit sûr.
      </p>
      <ul className="grid grid-cols-2 gap-2 border border-rule bg-white p-4 font-mono text-base tracking-wider" aria-label="Codes de secours">
        {codes.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn btn-outline" onClick={download}>
          Télécharger (.txt)
        </button>
        {onDone ? (
          <button type="button" className="btn btn-primary" onClick={onDone}>
            {doneLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function TwoFactorSetup({ qr, secret }: { qr: string; secret: string }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<keyof typeof ERRORS | null>(null);
  const [done, setDone] = useState<{ codes: string[]; finish: string } | null>(null);
  const [pending, start] = useTransition();

  if (done) {
    const finish = () =>
      start(async () => {
        await finishTotpSetup(done.finish);
        window.location.assign("/admin");
      });
    return <BackupCodes codes={done.codes} onDone={finish} doneLabel={pending ? "Ouverture…" : "J’ai enregistré mes codes, continuer"} />;
  }

  return (
    <form
      className="mt-6 space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const res = await confirmTotpSetup(code);
          if (res.ok && res.codes && res.finish) setDone({ codes: res.codes, finish: res.finish });
          else setError(res.error ?? "invalid");
        });
      }}
    >
      <p className="text-sm leading-relaxed">
        L’accès à l’administration demande un second facteur. Installez une application d’authentification (Google Authenticator,
        Microsoft Authenticator, 1Password…), puis scannez ce code.
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element -- inline SVG data URL, generated on the server */}
      <img src={qr} alt="QR code à scanner avec l’application d’authentification" width={192} height={192} className="border border-rule bg-white p-2" />
      <div className="text-sm">
        <p className="text-muted">Impossible de scanner ? Saisissez cette clé dans l’application :</p>
        <p className="mt-1 select-all break-all font-mono tracking-wider">{secret.match(/.{1,4}/g)?.join(" ")}</p>
      </div>
      <CodeField id="setup-code" label="Code à 6 chiffres affiché par l’application" value={code} onChange={setCode} />
      {error ? (
        <p role="alert" className="field-error">
          {ERRORS[error]}
        </p>
      ) : null}
      <button type="submit" className="btn btn-primary" disabled={pending || code.length !== 6}>
        {pending ? "Vérification…" : "Activer la double authentification"}
      </button>
    </form>
  );
}

export function TwoFactorVerify() {
  const [code, setCode] = useState("");
  const [backup, setBackup] = useState(false);
  const [error, setError] = useState<keyof typeof ERRORS | null>(null);
  const [pending, start] = useTransition();

  return (
    <form
      className="mt-6 space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const res = await verifySecondFactor(code);
          if (res.ok) window.location.assign("/admin");
          else {
            setError(res.error ?? "invalid");
            setCode("");
          }
        });
      }}
    >
      <p className="text-sm leading-relaxed">
        {backup
          ? "Saisissez l’un de vos codes de secours. Il ne servira plus ensuite."
          : "Saisissez le code à 6 chiffres affiché par votre application d’authentification."}
      </p>
      <CodeField id="mfa-code" label={backup ? "Code de secours" : "Code à 6 chiffres"} backup={backup} value={code} onChange={setCode} />
      {error ? (
        <p role="alert" className="field-error">
          {ERRORS[error]}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-6">
        <button type="submit" className="btn btn-primary" disabled={pending || code.length < 6}>
          {pending ? "Vérification…" : "Valider"}
        </button>
        <button
          type="button"
          className="link-line text-sm text-blue-deep"
          onClick={() => {
            setBackup((b) => !b);
            setCode("");
            setError(null);
          }}
        >
          {backup ? "Utiliser l’application" : "Utiliser un code de secours"}
        </button>
      </div>
    </form>
  );
}

/**
 * Sign-in, second step by email: the 6-digit code, or a backup code if the mailbox is out of reach.
 * "Resend": one per minute (the button counts down), five per hour; a new code cancels the old one.
 */
export function EmailCodeVerify({ maskedEmail, resendIn }: { maskedEmail: string; resendIn: number }) {
  const [code, setCode] = useState("");
  const [backup, setBackup] = useState(false);
  const [error, setError] = useState<keyof typeof EMAIL_ERRORS | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [wait, setWait] = useState(resendIn);
  const [pending, start] = useTransition();

  // One interval per countdown (not a timeout per second): it also keeps time when the tab is throttled or the clock is faked.
  const counting = wait > 0;
  useEffect(() => {
    if (!counting) return;
    const timer = setInterval(() => setWait((w) => Math.max(0, w - 1)), 1000);
    return () => clearInterval(timer);
  }, [counting]);

  const resend = () =>
    start(async () => {
      setError(null);
      const res = await resendLoginCode();
      if (res.ok) {
        setNotice("Un nouveau code vient d’être envoyé. L’ancien ne fonctionne plus.");
        setWait(60);
        setCode("");
      } else if (res.error === "tooSoon") {
        setNotice(null);
        setWait(res.resendIn ?? 60);
        setError(null);
      } else {
        setNotice(res.error === "rateLimited" ? "Trop de codes demandés cette heure-ci. Réessayez plus tard, ou utilisez un code de secours." : "Impossible d’envoyer un code pour le moment.");
      }
    });

  return (
    <form
      className="mt-6 space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const res = await verifySecondFactor(code);
          if (res.ok) window.location.assign("/admin");
          else {
            setNotice(null);
            setError(res.error ?? "invalid");
            setCode("");
          }
        });
      }}
    >
      <p className="text-sm leading-relaxed">
        {backup ? (
          "Saisissez l’un de vos codes de secours. Il ne servira plus ensuite."
        ) : (
          <>
            Nous avons envoyé un code à 6 chiffres à <strong>{maskedEmail}</strong>. Il est valable 10 minutes et ne sert qu’une fois.
          </>
        )}
      </p>
      <CodeField id="mfa-code" label={backup ? "Code de secours" : "Code reçu par email"} backup={backup} value={code} onChange={setCode} />
      <div aria-live="polite" className="space-y-2">
        {error ? (
          <p role="alert" className="field-error">
            {EMAIL_ERRORS[error]}
          </p>
        ) : null}
        {notice ? <p className="text-sm text-muted">{notice}</p> : null}
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <button type="submit" className="btn btn-primary" disabled={pending || code.length < 6}>
          {pending ? "Vérification…" : "Valider"}
        </button>
        {backup ? null : (
          <button type="button" className="link-line text-sm text-blue-deep disabled:opacity-60" onClick={resend} disabled={pending || wait > 0}>
            {wait > 0 ? `Renvoyer le code (${wait} s)` : "Renvoyer le code"}
          </button>
        )}
        <button
          type="button"
          className="link-line text-sm text-blue-deep"
          onClick={() => {
            setBackup((b) => !b);
            setCode("");
            setError(null);
            setNotice(null);
          }}
        >
          {backup ? "Utiliser le code reçu par email" : "Email inaccessible ? Utiliser un code de secours"}
        </button>
      </div>
    </form>
  );
}

/** Security page: new backup codes after a current code from the app. */
export function RegenerateBackupCodes({ method = "totp" }: { method?: "email" | "totp" }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<keyof typeof ERRORS | null>(null);
  const [codes, setCodes] = useState<string[] | null>(null);
  const [pending, start] = useTransition();
  if (codes) return <BackupCodes codes={codes} />;
  return (
    <form
      className="max-w-sm space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const res = await regenerateBackupCodes(code);
          if (res.ok && res.codes) setCodes(res.codes);
          else setError(res.error ?? "invalid");
        });
      }}
    >
      {method === "email" ? (
        <div>
          <label htmlFor="regen-password" className="field-label">
            Votre mot de passe
          </label>
          <input id="regen-password" type="password" className="field mt-2" autoComplete="current-password" required value={code} onChange={(e) => setCode(e.target.value)} />
        </div>
      ) : (
        <CodeField id="regen-code" label="Code actuel de l’application" value={code} onChange={setCode} />
      )}
      {error ? (
        <p role="alert" className="field-error">
          {ERRORS[error]}
        </p>
      ) : null}
      <button type="submit" className="btn btn-outline" disabled={pending || (method === "email" ? code.length === 0 : code.length !== 6)}>
        Générer de nouveaux codes de secours
      </button>
    </form>
  );
}
