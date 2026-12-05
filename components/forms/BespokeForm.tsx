"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useForm, type FieldErrors, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Minus, Plus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useVisitor } from "@/components/layout/VisitorProvider";
import { useProfilePrefill } from "./useProfilePrefill";
import { Link } from "@/i18n/navigation";
import { FormField } from "@/components/ui/FormField";
import { submitBespoke } from "@/lib/actions/forms";
import { Turnstile, type TurnstileHandle } from "@/components/forms/Turnstile";
import { BUDGETS, GUIDE_LANGUAGES, INTERESTS, MAX_TRAVELERS } from "@/lib/constants";
import { pad2 } from "@/lib/format";
import { bespokeSchema, type BespokeInput } from "@/lib/validators";
import { readQuote } from "@/lib/quote";

const STEPS: { key: "stepDates" | "stepTravelers" | "stepInterests" | "stepBudget" | "stepContact"; fields: FieldPath<BespokeInput>[] }[] = [
  { key: "stepDates", fields: ["startDate", "endDate", "flexibleDates"] },
  { key: "stepTravelers", fields: ["adults", "children"] },
  { key: "stepInterests", fields: ["interests"] },
  { key: "stepBudget", fields: ["budget", "guideLanguage"] },
  { key: "stepContact", fields: ["name", "email", "phone", "wechatId", "message"] },
];

export function BespokeForm({
  minDate,
  experiences,
  tours,
  turnstileSiteKey,
}: {
  minDate: string;
  /** Slug → "title · place" of every published experience, for the `?experience=` link. */
  experiences: Record<string, string>;
  /** Slug → title and length of every published tour, for the quote request (`?tour=&date=&travelers=`). */
  tours: Record<string, { label: string; days: number }>;
  turnstileSiteKey: string;
}) {
  const signedIn = Boolean(useVisitor());
  const profile = useProfilePrefill();
  const searchParams = useSearchParams();
  const experience = searchParams.get("experience");
  const t = useTranslations("bespoke");
  const c = useTranslations("common");
  const ti = useTranslations("interests");
  const tb = useTranslations("budgets");
  const tg = useTranslations("guideLanguages");
  const locale = useLocale();
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const turnstile = useRef<TurnstileHandle>(null);
  const [pending, startTransition] = useTransition();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    setValue,
    getValues,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<BespokeInput>({
    resolver: zodResolver(bespokeSchema),
    defaultValues: { flexibleDates: false, adults: 2, children: 0, interests: [], guideLanguage: locale === "fr" ? "fr" : "zh" },
  });

  // Signed-in visitors get their details filled in, unless they already typed something.
  useEffect(() => {
    if (!profile) return;
    for (const k of ["name", "email", "phone", "wechatId"] as const) if (!getValues(k)) setValue(k, profile[k]);
  }, [profile, getValues, setValue]);

  // Arriving from an experience ("?experience=slug"): the request starts with its name.
  useEffect(() => {
    const label = experience ? experiences[experience] : undefined;
    if (label && !getValues("message")) setValue("message", label);
  }, [experience, experiences, getValues, setValue]);

  // Arriving from a tour while online booking is closed ("Demander un devis"): tour, dates and travellers are filled in.
  useEffect(() => {
    const quote = readQuote(searchParams, tours);
    if (!quote) return;
    setValue("flexibleDates", false);
    setValue("startDate", quote.startDate);
    setValue("endDate", quote.endDate);
    setValue("adults", quote.adults);
    if (!getValues("message")) setValue("message", quote.message);
  }, [searchParams, tours, getValues, setValue]);

  // Move focus to the step title when the step changes (keyboard and screen-reader users).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step, done]);

  const flexible = watch("flexibleDates");
  const interests = watch("interests") ?? [];
  const adults = Number(watch("adults") ?? 1);
  const children = Number(watch("children") ?? 0);

  /**
   * The schema's date rule is a superRefine, which zod only runs once every
   * other field is valid; on step 1 the later steps are still empty, so the
   * dates are checked here explicitly.
   */
  const datesValid = () => {
    const v = getValues();
    if (v.flexibleDates) return true;
    const isDate = (s?: string) => Boolean(s && /^\d{4}-\d{2}-\d{2}$/.test(s));
    if (!isDate(v.startDate) || !isDate(v.endDate)) {
      setError("startDate", { message: "dateRequired" });
      return false;
    }
    if (v.endDate! <= v.startDate!) {
      setError("endDate", { message: "dateOrder" });
      return false;
    }
    clearErrors(["startDate", "endDate"]);
    return true;
  };

  const next = async () => {
    if (step === 0 && !datesValid()) return;
    const ok = await trigger(STEPS[step].fields);
    if (!ok) return;
    const nextStep = Math.min(step + 1, STEPS.length - 1);
    // Errors left over from whole-form validation should not greet the user on a fresh step.
    clearErrors(STEPS[nextStep].fields);
    setStep(nextStep);
  };

  /** On a failed submit, go back to the first step that has an error. */
  const onInvalid = (errs: FieldErrors<BespokeInput>) => {
    const index = STEPS.findIndex((s) => s.fields.some((f) => f in errs));
    if (index >= 0 && index !== step) setStep(index);
  };

  const onSubmit = (data: BespokeInput) => {
    setServerError(null);
    const website = (document.getElementById("bespoke-website") as HTMLInputElement | null)?.value ?? "";
    if (!token) return setServerError(c("captcha"));
    startTransition(async () => {
      const res = await submitBespoke({ ...data, website, turnstileToken: token }, locale);
      if (res.ok) return setDone(true);
      // A token works once: ask for a new one before the next try.
      turnstile.current?.reset();
      setServerError(c(res.error === "captcha" || res.error === "rateLimited" ? res.error : "error"));
    });
  };

  const counter = (name: "adults" | "children", value: number, min: number, label: string) => (
    <div>
      <span className="field-label" id={`${name}-label`}>
        {label}
      </span>
      <div className="flex max-w-xs items-center border border-rule bg-surface" role="group" aria-labelledby={`${name}-label`}>
        <button
          type="button"
          className="flex h-12 w-12 items-center justify-center disabled:opacity-30"
          disabled={value <= min}
          onClick={() => setValue(name, value - 1, { shouldValidate: true })}
          aria-label={`${label} −1`}
        >
          <Minus size={16} strokeWidth={1.25} />
        </button>
        <output className="flex-1 text-center font-serif text-2xl" aria-live="polite">
          {value}
        </output>
        <button
          type="button"
          className="flex h-12 w-12 items-center justify-center disabled:opacity-30"
          disabled={value >= MAX_TRAVELERS}
          onClick={() => setValue(name, value + 1, { shouldValidate: true })}
          aria-label={`${label} +1`}
        >
          <Plus size={16} strokeWidth={1.25} />
        </button>
      </div>
    </div>
  );

  if (done) {
    return (
      <div className="border border-rule bg-surface p-8 md:p-12">
        <p className="index-num">{pad2(STEPS.length)}</p>
        <h2 ref={headingRef} tabIndex={-1} className="mt-4 font-serif text-4xl outline-none">
          {t("successTitle")}
        </h2>
        <p className="lead mt-6 max-w-lg">{t("successBody")}</p>
        {signedIn ? (
          <p className="mt-4 text-sm">
            <Link href="/compte/demandes" className="link-line">
              {t("successAccount")}
            </Link>
          </p>
        ) : null}
      </div>
    );
  }

  const values = getValues();

  return (
    <form
      noValidate
      onSubmit={(e) => {
        // Enter on an intermediate step moves forward; only the last step submits.
        if (step < STEPS.length - 1) {
          e.preventDefault();
          void next();
          return;
        }
        void handleSubmit(onSubmit, onInvalid)(e);
      }}
    >
      {/* Honeypot */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="bespoke-website">Website</label>
        <input id="bespoke-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <ol className="grid grid-cols-5 border-t border-rule" aria-label={t("stepOf", { current: step + 1, total: STEPS.length })}>
        {STEPS.map((s, i) => (
          <li
            key={s.key}
            aria-current={i === step ? "step" : undefined}
            className={`-mt-px border-t pt-3 text-[0.7rem] sm:text-xs ${i === step ? "border-ink text-ink" : i < step ? "border-earth text-muted" : "border-transparent text-muted/70"}`}
          >
            <span className="index-num mr-1.5">{pad2(i + 1)}</span>
            <span className="hidden sm:inline">{t(s.key)}</span>
          </li>
        ))}
      </ol>

      <div className="mt-12 min-h-[22rem]">
        <p className="caption">{t("stepOf", { current: step + 1, total: STEPS.length })}</p>
        <h2 ref={headingRef} tabIndex={-1} className="mt-3 font-serif text-4xl outline-none">
          {t(STEPS[step].key)}
        </h2>

        <div className="mt-10">
          {step === 0 ? (
            <div className="grid gap-6 sm:grid-cols-2">
              <FormField id="startDate" label={t("startDate")} error={errors.startDate?.message}>
                <input type="date" min={minDate} className="field" disabled={flexible} {...register("startDate")} />
              </FormField>
              <FormField id="endDate" label={t("endDate")} error={errors.endDate?.message}>
                <input type="date" min={minDate} className="field" disabled={flexible} {...register("endDate")} />
              </FormField>
              <label className="flex items-center gap-3 text-sm sm:col-span-2">
                <input type="checkbox" className="check" {...register("flexibleDates")} />
                {t("flexible")}
              </label>
            </div>
          ) : null}

          {step === 1 ? (
            <div className="grid gap-8 sm:grid-cols-2">
              {counter("adults", adults, 1, t("adults"))}
              {counter("children", children, 0, t("children"))}
            </div>
          ) : null}

          {step === 2 ? (
            <fieldset>
              <legend className="field-label">
                {t("interestsLabel")} <span className="normal-case tracking-normal">· {t("interestsHint")}</span>
              </legend>
              <div className="grid grid-cols-1 border-l border-t border-rule sm:grid-cols-2">
                {INTERESTS.map((key) => {
                  const checked = interests.includes(key);
                  return (
                    <label
                      key={key}
                      className={`flex cursor-pointer items-center gap-3 border-b border-r border-rule px-5 py-4 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-sea ${
                        checked ? "bg-ink text-surface" : "bg-surface hover:bg-sand"
                      }`}
                    >
                      <input type="checkbox" value={key} className="sr-only" {...register("interests")} />
                      <span className="index-num" style={checked ? { color: "inherit" } : undefined}>
                        {pad2(INTERESTS.indexOf(key) + 1)}
                      </span>
                      {ti(key)}
                    </label>
                  );
                })}
              </div>
              {errors.interests ? (
                <p className="field-error" role="alert">
                  {t("errorInterests")}
                </p>
              ) : null}
            </fieldset>
          ) : null}

          {step === 3 ? (
            <div className="grid gap-10">
              <fieldset>
                <legend className="field-label">{t("budgetLabel")}</legend>
                <div className="grid gap-px border border-rule bg-rule sm:grid-cols-2">
                  {BUDGETS.map((b) => (
                    <label key={b} className="flex cursor-pointer items-center gap-3 bg-surface px-5 py-4">
                      <input type="radio" value={b} className="check" {...register("budget")} />
                      {tb(b)}
                    </label>
                  ))}
                </div>
                {errors.budget ? (
                  <p className="field-error" role="alert">
                    {c("required")}
                  </p>
                ) : null}
              </fieldset>
              <fieldset>
                <legend className="field-label">{t("guideLabel")}</legend>
                <div className="flex flex-wrap gap-6">
                  {GUIDE_LANGUAGES.map((g) => (
                    <label key={g} className="flex cursor-pointer items-center gap-3">
                      <input type="radio" value={g} className="check" {...register("guideLanguage")} />
                      {tg(g)}
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>
          ) : null}

          {step === 4 ? (
            <div className="grid gap-6 sm:grid-cols-2">
              <FormField id="name" label={t("name")} error={errors.name?.message}>
                <input className="field" autoComplete="name" {...register("name")} />
              </FormField>
              <FormField id="email" label={t("email")} error={errors.email?.message}>
                <input type="email" className="field" autoComplete="email" {...register("email")} />
              </FormField>
              <FormField id="phone" label={t("phone")} error={errors.phone?.message} optional>
                <input type="tel" className="field" autoComplete="tel" {...register("phone")} />
              </FormField>
              <FormField id="wechatId" label={t("wechatId")} error={errors.wechatId?.message} optional>
                <input className="field" autoComplete="off" {...register("wechatId")} />
              </FormField>
              <FormField id="message" label={t("message")} error={errors.message?.message} optional className="sm:col-span-2">
                <textarea className="field" {...register("message")} />
              </FormField>

              <div className="sm:col-span-2">
                <Turnstile ref={turnstile} siteKey={turnstileSiteKey} locale={locale} onToken={setToken} />
              </div>

              <div className="border-t border-rule pt-6 text-sm text-muted sm:col-span-2">
                <p className="caption">{t("summary")}</p>
                <p className="mt-2">
                  {values.flexibleDates || !values.startDate ? t("flexible") : `${values.startDate} → ${values.endDate}`} ·{" "}
                  {t("adults")} {String(values.adults)}, {t("children")} {String(values.children)} · {(values.interests ?? []).map((k) => ti(k)).join(", ")}
                  {values.budget ? ` · ${tb(values.budget)}` : ""}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {serverError ? (
        <p role="alert" className="field-error">
          {serverError}
        </p>
      ) : null}

      <div className="mt-10 flex items-center justify-between gap-4 border-t border-rule pt-6">
        {step > 0 ? (
          <button type="button" className="btn btn-outline" onClick={() => setStep((s) => s - 1)}>
            <ArrowLeft size={16} strokeWidth={1.25} aria-hidden />
            {c("previous")}
          </button>
        ) : (
          <span />
        )}
        {step < STEPS.length - 1 ? (
          <button key="next" type="button" className="btn btn-primary" onClick={next}>
            {c("next")}
            <ArrowRight size={16} strokeWidth={1.25} aria-hidden />
          </button>
        ) : (
          <button key="submit" type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? c("sending") : t("submit")}
          </button>
        )}
      </div>
    </form>
  );
}
