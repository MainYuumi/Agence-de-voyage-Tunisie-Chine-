"use client";

import { useState, useTransition } from "react";
import { acceptInvitation } from "@/lib/actions/team";

const TEXT: Record<string, string> = {
  rateLimited: "Trop d’essais. Réessayez plus tard.",
  closed: "Ce lien n’est plus valable.",
  exists: "Cette adresse a déjà un compte.",
  invalid: "Vérifiez les champs.",
  passwordMismatch: "Les mots de passe ne correspondent pas.",
};

export function AcceptInvitationForm({ token }: { token: string }) {
  const [v, setV] = useState({ name: "", password: "", confirmPassword: "" });
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: e.target.value });
  return (
    <form
      noValidate
      className="mt-6 space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        setFields({});
        startTransition(async () => {
          const res = await acceptInvitation({ token, ...v });
          if (res.ok) {
            window.location.assign("/fr/connexion?callbackUrl=/admin");
            return;
          }
          setError(TEXT[res.error] ?? "Une erreur est survenue.");
          if (res.fieldErrors) setFields(res.fieldErrors);
        });
      }}
    >
      <div>
        <label htmlFor="inv-name" className="field-label">Nom complet</label>
        <input id="inv-name" autoComplete="name" value={v.name} onChange={set("name")} className="field" />
        {fields.name ? <p className="field-error">Nom trop court.</p> : null}
      </div>
      <div>
        <label htmlFor="inv-pass" className="field-label">Mot de passe (12 caractères minimum)</label>
        <input id="inv-pass" type="password" autoComplete="new-password" value={v.password} onChange={set("password")} className="field" />
        {fields.password ? <p className="field-error">Mot de passe trop faible (12 caractères, majuscule, minuscule, chiffre).</p> : null}
      </div>
      <div>
        <label htmlFor="inv-conf" className="field-label">Confirmer le mot de passe</label>
        <input id="inv-conf" type="password" autoComplete="new-password" value={v.confirmPassword} onChange={set("confirmPassword")} className="field" />
        {fields.confirmPassword ? <p className="field-error">{TEXT[fields.confirmPassword] ?? "Invalide."}</p> : null}
      </div>
      {error ? <p role="alert" className="field-error">{error}</p> : null}
      <button type="submit" className="btn btn-primary w-full justify-center" disabled={pending}>{pending ? "Création…" : "Créer mon compte"}</button>
    </form>
  );
}
