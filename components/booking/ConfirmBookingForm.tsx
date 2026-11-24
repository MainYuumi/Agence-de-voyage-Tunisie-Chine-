"use client";

import { useState, useTransition } from "react";
import { ArrowRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { createBooking } from "@/lib/actions/booking";
import type { BookingRequest } from "@/lib/validators";

export function ConfirmBookingForm({ request }: { request: BookingRequest }) {
  const t = useTranslations("booking");
  const v = useTranslations("validation");
  const locale = useLocale();
  const [notes, setNotes] = useState("");
  const [accept, setAccept] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accept) {
      setError(v("terms"));
      return;
    }
    setError(null);
    startTransition(async () => {
      const res = await createBooking({ ...request, notes, acceptTerms: true }, locale);
      if (res?.error) setError(res.error === "invalid" ? t("invalid") : v.has(res.error as never) ? v(res.error as never) : t("invalid"));
    });
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <div>
        <label htmlFor="notes" className="field-label">
          {t("notes")}
        </label>
        <textarea id="notes" className="field" maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>
      <div>
        <label className="flex cursor-pointer items-start gap-3 text-sm">
          <input
            type="checkbox"
            className="check mt-0.5"
            checked={accept}
            onChange={(e) => setAccept(e.target.checked)}
            aria-invalid={error && !accept ? true : undefined}
            aria-describedby={error ? "confirm-error" : undefined}
          />
          <span>
            {t("termsAccept")}{" "}
            <Link href="/cgv" className="link-line" target="_blank">
              {t("termsLink")}
            </Link>
          </span>
        </label>
      </div>
      {error ? (
        <p id="confirm-error" role="alert" className="field-error">
          {error}
        </p>
      ) : null}
      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? "…" : t("confirmAndPay")}
        <ArrowRight size={16} strokeWidth={1.25} aria-hidden />
      </button>
    </form>
  );
}
