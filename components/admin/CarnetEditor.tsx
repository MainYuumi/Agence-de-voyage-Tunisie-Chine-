"use client";

import { useEffect, useState, useTransition } from "react";
import { previewCarnet, sendCarnet } from "@/lib/actions/carnet";

const LANGS = [
  { value: "zh", label: "中文" },
  { value: "fr", label: "Français" },
  { value: "en", label: "English" },
] as const;
type Lang = (typeof LANGS)[number]["value"];

type Preview = { url: string; filename: string; proof: string; locale: Lang; note: string };

/** Generate, read, then send: sending only unlocks for the exact notebook that was previewed. */
export function CarnetEditor({ bookingId, defaultLocale, clientEmail }: { bookingId: string; defaultLocale: Lang; clientEmail: string }) {
  const [locale, setLocale] = useState<Lang>(defaultLocale);
  const [note, setNote] = useState("");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [reviewed, setReviewed] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  // The preview belongs to one language and one note: changing either invalidates it.
  const current = preview && preview.locale === locale && preview.note === note.trim();
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview.url)), [preview]);

  const generate = () => {
    setMessage(null);
    setReviewed(false);
    startTransition(async () => {
      const res = await previewCarnet({ bookingId, locale, note });
      if (!res.ok) return setMessage({ ok: false, text: res.error });
      const bytes = Uint8Array.from(atob(res.pdfBase64), (c) => c.charCodeAt(0));
      setPreview({ url: URL.createObjectURL(new Blob([bytes], { type: "application/pdf" })), filename: res.filename, proof: res.proof, locale, note: note.trim() });
    });
  };

  const send = () => {
    if (!preview || !current) return;
    setMessage(null);
    startTransition(async () => {
      const res = await sendCarnet({ bookingId, locale, note, proof: preview.proof });
      setMessage(res.ok ? { ok: true, text: `Carnet envoyé à ${clientEmail}.` } : { ok: false, text: res.error });
      if (res.ok) setReviewed(false);
    });
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-6 md:grid-cols-3">
        <div>
          <label htmlFor="carnet-lang" className="field-label">
            Langue du carnet
          </label>
          <select id="carnet-lang" className="field" value={locale} onChange={(e) => setLocale(e.target.value as Lang)}>
            {LANGS.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-muted">Par défaut, la langue du compte du client.</p>
        </div>
        <div className="md:col-span-2">
          <label htmlFor="carnet-note" className="field-label">
            Mot de bienvenue (facultatif)
          </label>
          <textarea id="carnet-note" className="field min-h-32" maxLength={1500} value={note} onChange={(e) => setNote(e.target.value)} />
          <p className="mt-1.5 text-xs text-muted">Écrit dans la langue choisie, affiché en tête du carnet. {note.length} / 1500</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button type="button" className="btn btn-outline" disabled={pending} onClick={generate}>
          {pending && !preview ? "Génération…" : preview ? "Régénérer l’aperçu" : "Générer l’aperçu"}
        </button>
        {preview ? (
          <a href={preview.url} target="_blank" rel="noopener" className="link-line text-sm">
            Ouvrir l’aperçu (PDF){current ? "" : " — périmé, à régénérer"}
          </a>
        ) : null}
      </div>

      {preview && current ? (
        <div className="space-y-4 border border-rule bg-surface p-6">
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" className="check mt-1" checked={reviewed} onChange={(e) => setReviewed(e.target.checked)} />
            <span>J’ai ouvert et relu ce carnet : programme, dates et mot de bienvenue sont corrects.</span>
          </label>
          <button type="button" className="btn btn-primary" disabled={!reviewed || pending} onClick={send}>
            {pending ? "Envoi…" : `Envoyer à ${clientEmail}`}
          </button>
        </div>
      ) : null}

      {message ? (
        <p role={message.ok ? "status" : "alert"} className={message.ok ? "text-sm text-ok" : "field-error"}>
          {message.text}
        </p>
      ) : null}
    </div>
  );
}
