"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { FakeQr } from "@/components/ui/FakeQr";
import { confirmPayment } from "@/lib/actions/booking";
import { PAYMENT_METHODS, type PaymentMethod } from "@/lib/constants";

const PROCESSING_MS = 2000;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function PaymentPanel({ reference, amountLabel }: { reference: string; amountLabel: string }) {
  const t = useTranslations("booking");
  const p = useTranslations("payment");
  const locale = useLocale();
  const router = useRouter();
  const [method, setMethod] = useState<PaymentMethod>(locale === "zh" ? "WECHAT" : "CARD");
  const [state, setState] = useState<"idle" | "processing" | "error">("idle");

  const usesQr = method === "WECHAT" || method === "ALIPAY";

  const pay = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (state === "processing") return;
    setState("processing");
    try {
      // The server action runs while the simulated 2 s verification is shown.
      const [res] = await Promise.all([confirmPayment({ reference, method }, locale), wait(PROCESSING_MS)]);
      if (!res.ok) {
        setState("error");
        return;
      }
      router.push(`/reservation/${reference}/confirmation`);
    } catch {
      setState("error");
    }
  };

  return (
    <div>
      <fieldset disabled={state === "processing"}>
        <legend className="field-label">{t("paymentTitle")}</legend>
        <div role="radiogroup" className="grid grid-cols-2 border-l border-t border-rule sm:grid-cols-4">
          {PAYMENT_METHODS.map((m) => (
            <label
              key={m}
              className={`flex min-h-14 cursor-pointer items-center justify-center border-b border-r border-rule px-3 text-center text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-sea ${
                method === m ? "bg-ink text-surface" : "bg-surface hover:bg-sand"
              }`}
            >
              <input type="radio" name="method" value={m} checked={method === m} onChange={() => setMethod(m)} className="sr-only" />
              {p(m)}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-8 border border-rule bg-surface p-6 md:p-10">
        {usesQr ? (
          <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
            <FakeQr seed={`${reference}-${method}`} label={t("qrNote")} size={168} />
            <div>
              <p className="font-serif text-2xl">{t("scanWith", { app: p(method) })}</p>
              <p className="mt-2 text-sm text-muted">
                {t("amountDue")} · <span className="text-ink">{amountLabel}</span>
              </p>
              <p className="mt-2 text-xs text-muted">{t("qrNote")}</p>
              <button type="button" className="btn btn-primary mt-6" onClick={() => pay()} disabled={state === "processing"}>
                {t("iHavePaid")}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={pay} className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="card-holder" className="field-label">
                {t("cardHolder")}
              </label>
              <input id="card-holder" className="field" autoComplete="off" defaultValue="" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="card-number" className="field-label">
                {t("cardNumber")}
              </label>
              <input
                id="card-number"
                className="field tracking-[0.12em]"
                inputMode="numeric"
                autoComplete="off"
                placeholder={method === "UNIONPAY" ? "6200 0000 0000 0000" : "4000 0000 0000 0000"}
              />
            </div>
            <div>
              <label htmlFor="card-exp" className="field-label">
                {t("cardExpiry")}
              </label>
              <input id="card-exp" className="field" inputMode="numeric" autoComplete="off" placeholder="12/28" />
            </div>
            <div>
              <label htmlFor="card-cvc" className="field-label">
                {t("cardCvc")}
              </label>
              <input id="card-cvc" className="field" inputMode="numeric" autoComplete="off" placeholder="123" />
            </div>
            <p className="text-xs text-muted sm:col-span-2">{t("cardDemo")}</p>
            <button type="submit" className="btn btn-primary sm:col-span-2" disabled={state === "processing"}>
              {t("pay", { amount: amountLabel })}
            </button>
          </form>
        )}
      </div>

      <div aria-live="assertive" className="mt-6 min-h-6">
        {state === "processing" ? (
          <p className="flex items-center gap-3 text-sm">
            <span aria-hidden className="h-px w-16 overflow-hidden bg-rule">
              <span className="block h-px w-full origin-left animate-[progress_2s_ease-out_forwards] bg-ink" />
            </span>
            {t("processing")}
          </p>
        ) : state === "error" ? (
          <p role="alert" className="text-sm text-danger">
            {t("paymentFailed")}
          </p>
        ) : null}
      </div>
    </div>
  );
}
