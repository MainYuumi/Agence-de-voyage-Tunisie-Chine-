"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { startKonnectPayment } from "@/lib/actions/booking";

/** Refreshes of the return page while Konnect has not confirmed yet (every 4 s, about half a minute). */
const MAX_CHECKS = 8;

/**
 * Konnect checkout: the button asks the server for the payment link (never built in the browser)
 * and leaves for Konnect's page. Back from Konnect (`verifying`), the page re-asks Konnect for the
 * status on every refresh; the booking is confirmed by that answer or by the webhook.
 */
export function KonnectPanel({
  reference,
  amountLabel,
  chargedLabel,
  sandbox,
  verifying,
}: {
  reference: string;
  amountLabel: string;
  chargedLabel: string;
  sandbox: boolean;
  verifying: boolean;
}) {
  const t = useTranslations("booking");
  const locale = useLocale();
  const router = useRouter();
  const [state, setState] = useState<"idle" | "redirecting" | "error">("idle");
  const [checks, setChecks] = useState(0);
  const waiting = verifying && checks < MAX_CHECKS;

  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => {
      setChecks((c) => c + 1);
      router.refresh();
    }, 4000);
    return () => clearTimeout(timer);
  }, [waiting, checks, router]);

  const pay = async () => {
    if (state === "redirecting") return;
    setState("redirecting");
    try {
      const res = await startKonnectPayment({ reference }, locale);
      if (res.ok && res.paid) router.push(`/reservation/${reference}/confirmation`);
      else if (res.ok && res.payUrl) window.location.assign(res.payUrl);
      else setState("error");
    } catch {
      setState("error");
    }
  };

  return (
    <div className="border border-rule bg-surface p-6 md:p-10">
      <dl className="grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="field-label">{t("amountDue")}</dt>
          <dd className="font-serif text-3xl">{amountLabel}</dd>
        </div>
        <div>
          <dt className="field-label">{t("konnectChargedLabel")}</dt>
          <dd className="font-serif text-3xl">{chargedLabel}</dd>
        </div>
      </dl>
      <p className="mt-6 text-sm leading-relaxed text-muted">{t("konnectMethods")}</p>
      {sandbox ? <p className="mt-2 text-sm leading-relaxed text-muted">{t("konnectSandbox")}</p> : null}

      <div aria-live="polite" className="mt-8">
        {waiting ? (
          <p role="status" className="flex items-center gap-3 text-sm">
            <span aria-hidden className="h-px w-16 overflow-hidden bg-rule">
              <span className="block h-px w-full origin-left animate-[progress_2s_ease-out_infinite] bg-ink" />
            </span>
            {t("konnectVerifying")}
          </p>
        ) : verifying ? (
          <p role="status" className="text-sm leading-relaxed">
            {t("konnectNotPaidYet")}
          </p>
        ) : null}
      </div>

      {!waiting ? (
        <button type="button" className="btn btn-primary mt-6" onClick={pay} disabled={state === "redirecting"}>
          {state === "redirecting" ? t("konnectRedirecting") : verifying ? t("konnectRetry") : t("konnectPay", { amount: chargedLabel })}
        </button>
      ) : null}
      {state === "error" ? (
        <p role="alert" className="mt-4 text-sm text-danger">
          {t("konnectUnavailable")}
        </p>
      ) : null}
    </div>
  );
}
