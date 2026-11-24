"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { cancelBooking } from "@/lib/actions/booking";

/** Two-step cancellation: ask, then confirm. */
export function CancelBookingButton({ reference }: { reference: string }) {
  const t = useTranslations("account");
  const c = useTranslations("common");
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (!asking) {
    return (
      <button type="button" className="link-line text-sm text-danger" onClick={() => setAsking(true)}>
        {t("cancel")}
      </button>
    );
  }

  return (
    <div role="alertdialog" aria-label={t("cancel")} className="border border-rule bg-sand p-4 text-sm">
      <p>{t("cancelQuestion")}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          className="btn btn-sm border-danger bg-danger text-surface"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const res = await cancelBooking({ reference });
              if (res.ok) {
                setAsking(false);
                router.refresh();
              } else setError(res.error === "tooLate" ? t("cancelNotAllowed") : c("error"));
            })
          }
        >
          {t("cancelConfirm")}
        </button>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setAsking(false)} disabled={pending}>
          {t("cancelKeep")}
        </button>
      </div>
      {error ? (
        <p role="alert" className="field-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
