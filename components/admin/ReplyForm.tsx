"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateRequest } from "@/lib/actions/admin";

export function ReplyForm({
  id,
  kind,
  status,
  reply,
}: {
  id: string;
  kind: "custom" | "contact";
  status: string;
  reply: string | null;
}) {
  const router = useRouter();
  const [text, setText] = useState(reply ?? "");
  const [handled, setHandled] = useState(status === "HANDLED");
  const [sendEmail, setSendEmail] = useState(true);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const save = (nextHandled: boolean) =>
    startTransition(async () => {
      const res = await updateRequest({ id, kind, status: nextHandled ? "HANDLED" : "NEW", reply: text, sendEmail: sendEmail && Boolean(text) });
      if (!res.ok) {
        setMessage({ ok: false, text: res.error });
        return;
      }
      setHandled(nextHandled);
      setMessage({ ok: true, text: res.emailed ? "Enregistré, réponse envoyée par email (aperçu Ethereal dans la console)." : "Enregistré." });
      router.refresh();
    });

  return (
    <div className="space-y-3">
      <label htmlFor={`reply-${id}`} className="field-label">
        Réponse
      </label>
      <textarea id={`reply-${id}`} className="field min-h-28" value={text} onChange={(e) => setText(e.target.value)} maxLength={5000} />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" className="check" checked={sendEmail} onChange={(e) => setSendEmail(e.target.checked)} />
        Envoyer la réponse par email
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-primary btn-sm" disabled={pending} onClick={() => save(true)}>
          {text ? "Répondre et marquer traité" : "Marquer traité"}
        </button>
        {handled ? (
          <button type="button" className="btn btn-outline btn-sm" disabled={pending} onClick={() => save(false)}>
            Repasser en non traité
          </button>
        ) : null}
      </div>
      {message ? (
        <p role="status" className={`text-sm ${message.ok ? "text-ok" : "text-danger"}`}>
          {message.text}
        </p>
      ) : null}
    </div>
  );
}
