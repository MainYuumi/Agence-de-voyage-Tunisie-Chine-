"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, Loader2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { FormField } from "@/components/ui/FormField";
import { PasswordInput, PasswordStrength } from "@/components/auth/PasswordInput";
import { requestPasswordResetAction, resetPasswordAction, signInAction, signUpAction } from "@/lib/actions/auth";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
  type ForgotPasswordInput,
  type ResetPasswordInput,
  type SignInInput,
  type SignUpInput,
} from "@/lib/validators";

function ErrorBox({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="border-l-2 border-danger bg-white px-4 py-3 text-sm text-danger">
      {children}
    </p>
  );
}

/** Full-width primary button with a loading state. */
function SubmitButton({ pending, label, pendingLabel }: { pending: boolean; label: string; pendingLabel: string }) {
  return (
    <button type="submit" className="btn btn-primary h-12 w-full" disabled={pending} aria-busy={pending}>
      {pending ? (
        <>
          <Loader2 size={16} strokeWidth={1.5} className="animate-spin motion-reduce:animate-none" aria-hidden />
          {pendingLabel}
        </>
      ) : (
        <>
          {label}
          <ArrowRight size={16} strokeWidth={1.25} aria-hidden />
        </>
      )}
    </button>
  );
}

/** "or", between two thin rules. */
function OrSeparator() {
  const t = useTranslations("auth");
  return (
    <div className="flex items-center gap-4 text-xs uppercase tracking-[0.14em] text-muted" role="separator" aria-label={t("or")}>
      <span aria-hidden className="h-px flex-1 bg-[#8f8170]" />
      <span aria-hidden>{t("or")}</span>
      <span aria-hidden className="h-px flex-1 bg-[#8f8170]" />
    </div>
  );
}

/** A question, then the other page as a full-width outline button. */
function SwitchLink({ question, label, href }: { question: string; label: string; href: string }) {
  return (
    <div className="text-center">
      <p className="text-sm text-muted">{question}</p>
      <Link href={href} className="btn btn-outline mt-3 h-12 w-full">
        {label}
      </Link>
    </div>
  );
}

/** Terms or privacy policy, in a new tab so the form keeps what was typed. */
function LegalLink({ href, children }: { href: "/cgv" | "/confidentialite"; children: ReactNode }) {
  const t = useTranslations("auth");
  return (
    <Link href={href} target="_blank" className="link-line text-blue-deep">
      {children}
      <span className="sr-only"> {t("newTab")}</span>
    </Link>
  );
}

const withCallback = (path: string, callbackUrl?: string) => (callbackUrl ? `${path}?callbackUrl=${encodeURIComponent(callbackUrl)}` : path);

/** `demo`: the seed's demo account, passed by the page only in demo mode (DEMO_MODE in lib/site.ts). */
export function SignInForm({ callbackUrl, notice, demo }: { callbackUrl?: string; notice?: string; demo?: { email: string; password: string } }) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [serverError, setServerError] = useState<string | null>(null);
  const [filled, setFilled] = useState(false);
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<SignInInput>({ resolver: zodResolver(signInSchema), defaultValues: { remember: true } });

  const onSubmit = (data: SignInInput) => {
    setServerError(null);
    startTransition(async () => {
      const res = await signInAction(data, callbackUrl, locale);
      if (res?.error) setServerError(t("invalidCredentials"));
    });
  };

  const fillDemo = () => {
    if (!demo) return;
    setValue("email", demo.email, { shouldValidate: true });
    setValue("password", demo.password, { shouldValidate: true });
    setFilled(true);
  };

  return (
    <div className="space-y-7">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {notice ? (
          <p role="status" className="border-l-2 border-ok bg-white px-4 py-3 text-sm text-ok">
            {notice}
          </p>
        ) : null}
        {serverError ? <ErrorBox>{serverError}</ErrorBox> : null}
        <FormField id="email" label={t("email")} error={errors.email?.message}>
          <input type="email" autoComplete="email" inputMode="email" className="field-soft" {...register("email")} />
        </FormField>
        <FormField id="password" label={t("password")} error={errors.password?.message}>
          <PasswordInput autoComplete="current-password" {...register("password")} />
        </FormField>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm">
          <label htmlFor="remember" className="flex cursor-pointer items-center gap-2.5 text-ink">
            <input id="remember" type="checkbox" className="check" {...register("remember")} />
            {t("remember")}
          </label>
          <Link href="/mot-de-passe-oublie" className="link-line text-blue-deep">
            {t("forgot")}
          </Link>
        </div>
        <SubmitButton pending={pending} label={t("submitSignIn")} pendingLabel={t("signingIn")} />
      </form>
      <OrSeparator />
      <SwitchLink question={t("noAccount")} label={t("createOne")} href={withCallback("/inscription", callbackUrl)} />
      {demo ? (
      <div className="text-center">
        <button type="button" onClick={fillDemo} className="link-line text-xs text-muted hover:text-ink">
          {t("demoFill")}
        </button>
        <p aria-live="polite" className="sr-only">
          {filled ? t("demoFilled") : ""}
        </p>
      </div>
      ) : null}
    </div>
  );
}

export function SignUpForm({ callbackUrl }: { callbackUrl?: string }) {
  const t = useTranslations("auth");
  const v = useTranslations("validation");
  const locale = useLocale();
  const [serverError, setServerError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SignUpInput>({ resolver: zodResolver(signUpSchema), defaultValues: { acceptTerms: false } });
  const password = watch("password") ?? "";

  const onSubmit = (data: SignUpInput) => {
    setServerError(null);
    startTransition(async () => {
      const res = await signUpAction(data, callbackUrl, locale);
      if (res?.error) setServerError(res.error === "emailTaken" ? t("emailTaken") : t("invalidCredentials"));
    });
  };

  const termsError = errors.acceptTerms?.message;

  return (
    <div className="space-y-7">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {serverError ? <ErrorBox>{serverError}</ErrorBox> : null}
        <FormField id="name" label={t("name")} error={errors.name?.message}>
          <input type="text" autoComplete="name" className="field-soft" {...register("name")} />
        </FormField>
        <FormField id="email" label={t("email")} error={errors.email?.message}>
          <input type="email" autoComplete="email" inputMode="email" className="field-soft" {...register("email")} />
        </FormField>
        <div>
          <FormField id="password" label={t("password")} error={errors.password?.message} hint={t("passwordHint")}>
            <PasswordInput autoComplete="new-password" {...register("password")} />
          </FormField>
          <PasswordStrength password={password} id="password-strength" />
        </div>
        <FormField id="confirmPassword" label={t("confirmPassword")} error={errors.confirmPassword?.message}>
          <PasswordInput autoComplete="new-password" {...register("confirmPassword")} />
        </FormField>
        <div>
          <div className="flex items-start gap-3 text-sm leading-relaxed text-ink">
            <input
              id="acceptTerms"
              type="checkbox"
              className="check mt-1"
              aria-invalid={termsError ? true : undefined}
              aria-describedby={termsError ? "acceptTerms-error" : undefined}
              {...register("acceptTerms")}
            />
            <label htmlFor="acceptTerms">{t.rich("acceptTerms", {
                terms: (chunks) => <LegalLink href="/cgv">{chunks}</LegalLink>,
                privacy: (chunks) => <LegalLink href="/confidentialite">{chunks}</LegalLink>,
              })}</label>
          </div>
          {termsError ? (
            <p id="acceptTerms-error" role="alert" className="field-error">
              {v.has(termsError as never) ? v(termsError as never) : termsError}
            </p>
          ) : null}
        </div>
        <SubmitButton pending={pending} label={t("submitSignUp")} pendingLabel={t("signingUp")} />
      </form>
      <OrSeparator />
      <SwitchLink question={t("haveAccount")} label={t("signInLink")} href={withCallback("/connexion", callbackUrl)} />
    </div>
  );
}

export function ForgotPasswordForm() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [sent, setSent] = useState(false);
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema) });

  const onSubmit = (data: ForgotPasswordInput) =>
    startTransition(async () => {
      const res = await requestPasswordResetAction(data, locale);
      if (res.ok) setSent(true);
    });

  return (
    <div className="space-y-8">
      <section aria-labelledby="forgot-steps" className="border-y border-[#8f8170] py-6">
        <h2 id="forgot-steps" className="field-label font-sans">
          {t("forgotStepsTitle")}
        </h2>
        <ol className="mt-4 space-y-3 text-sm leading-relaxed text-ink">
          {[1, 2, 3].map((n) => (
            <li key={n} className="flex gap-3">
              <span aria-hidden className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-blue/50 text-xs text-blue-deep">
                {n}
              </span>
              <span>{t(`forgotStep${n}` as "forgotStep1")}</span>
            </li>
          ))}
        </ol>
      </section>
      {sent ? (
        <div role="status" className="space-y-3 border-l-2 border-ok bg-white px-4 py-4 text-sm">
          <p className="text-ink">{t("forgotSent")}</p>
          <p className="text-xs text-muted">{t("forgotDemo")}</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <FormField id="email" label={t("email")} error={errors.email?.message}>
            <input type="email" autoComplete="email" inputMode="email" className="field-soft" {...register("email")} />
          </FormField>
          <SubmitButton pending={pending} label={t("forgotSubmit")} pendingLabel={t("forgotSending")} />
        </form>
      )}
      <p className="text-center text-sm">
        <Link href="/connexion" className="link-line text-blue-deep">
          {t("backToSignIn")}
        </Link>
      </p>
    </div>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [expired, setExpired] = useState(false);
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResetPasswordInput>({ resolver: zodResolver(resetPasswordSchema), defaultValues: { token } });
  const password = watch("password") ?? "";

  const onSubmit = (data: ResetPasswordInput) =>
    startTransition(async () => {
      const res = await resetPasswordAction(data, locale);
      if (res?.error) setExpired(true);
    });

  if (expired || errors.token) {
    return (
      <div className="space-y-6">
        <ErrorBox>{t("invalidToken")}</ErrorBox>
        <Link href="/mot-de-passe-oublie" className="btn btn-primary h-12 w-full">
          {t("requestNew")}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <input type="hidden" {...register("token")} />
      <div>
        <FormField id="password" label={t("newPassword")} error={errors.password?.message} hint={t("passwordHint")}>
          <PasswordInput autoComplete="new-password" {...register("password")} />
        </FormField>
        <PasswordStrength password={password} id="password-strength" />
      </div>
      <FormField id="confirmPassword" label={t("confirmPassword")} error={errors.confirmPassword?.message}>
        <PasswordInput autoComplete="new-password" {...register("confirmPassword")} />
      </FormField>
      <SubmitButton pending={pending} label={t("resetSubmit")} pendingLabel={t("resetSaving")} />
    </form>
  );
}
