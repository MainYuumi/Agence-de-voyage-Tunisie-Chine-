"use client";

import { useRef, useState, useTransition, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, Loader2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { FormField } from "@/components/ui/FormField";
import { PasswordInput, PasswordStrength } from "@/components/auth/PasswordInput";
import { Turnstile, type TurnstileHandle } from "@/components/forms/Turnstile";
import { requestPasswordResetAction, resendVerificationAction, resetPasswordAction, signInAction, signUpAction } from "@/lib/actions/auth";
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

/** Cloudflare Turnstile for one form: the widget, its current token and a reset (a token works once). */
function useHumanCheck(siteKey: string) {
  const locale = useLocale();
  const [token, setToken] = useState<string | null>(null);
  const ref = useRef<TurnstileHandle>(null);
  const widget = <Turnstile ref={ref} siteKey={siteKey} locale={locale} onToken={setToken} />;
  return { token, widget, reset: () => ref.current?.reset() };
}

type ServerError = "invalidCredentials" | "emailTaken" | "invalid" | "invalidToken" | "captcha" | "rateLimited" | "locked" | "unverified";

/** Text for an error code returned by the auth actions. */
function useErrorText() {
  const t = useTranslations("auth");
  const c = useTranslations("common");
  return (code: ServerError) => {
    switch (code) {
      case "captcha":
        return c("captcha");
      case "rateLimited":
      case "locked":
      case "unverified":
      case "emailTaken":
        return t(code);
      default:
        return t("invalidCredentials");
    }
  };
}

const withCallback = (path: string, callbackUrl?: string) => (callbackUrl ? `${path}?callbackUrl=${encodeURIComponent(callbackUrl)}` : path);

/** `demo`: the seed's demo account, passed by the page only in demo mode (DEMO_MODE in lib/site.ts). */
export function SignInForm({
  callbackUrl,
  notice,
  demo,
  turnstileSiteKey,
}: {
  callbackUrl?: string;
  notice?: string;
  demo?: { email: string; password: string };
  turnstileSiteKey: string;
}) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const errorText = useErrorText();
  const human = useHumanCheck(turnstileSiteKey);
  const [serverError, setServerError] = useState<ServerError | null>(null);
  const [resent, setResent] = useState(false);
  const [filled, setFilled] = useState(false);
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<SignInInput>({ resolver: zodResolver(signInSchema), defaultValues: { remember: true } });

  const onSubmit = (data: SignInInput) => {
    setServerError(null);
    setResent(false);
    if (!human.token) return setServerError("captcha");
    startTransition(async () => {
      const res = await signInAction(data, callbackUrl, locale, human.token ?? undefined);
      human.reset();
      if (res?.error) setServerError(res.error);
    });
  };

  const resend = () =>
    startTransition(async () => {
      const res = await resendVerificationAction(getValues("email"), locale, human.token ?? undefined);
      human.reset();
      if (res.ok) setResent(true);
      else setServerError(res.error ?? "captcha");
    });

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
        {serverError ? (
          <ErrorBox>
            {errorText(serverError)}
            {serverError === "unverified" ? (
              <button type="button" onClick={resend} disabled={pending || !human.token} className="link-line mt-2 block text-blue-deep">
                {t("resendLink")}
              </button>
            ) : null}
          </ErrorBox>
        ) : null}
        {resent ? (
          <p role="status" className="border-l-2 border-ok bg-white px-4 py-3 text-sm text-ok">
            {t("resent")}
          </p>
        ) : null}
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
        {human.widget}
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

export function SignUpForm({ callbackUrl, turnstileSiteKey }: { callbackUrl?: string; turnstileSiteKey: string }) {
  const t = useTranslations("auth");
  const v = useTranslations("validation");
  const locale = useLocale();
  const errorText = useErrorText();
  const human = useHumanCheck(turnstileSiteKey);
  const [serverError, setServerError] = useState<ServerError | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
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
    if (!human.token) return setServerError("captcha");
    startTransition(async () => {
      const res = await signUpAction(data, callbackUrl, locale, human.token ?? undefined);
      human.reset();
      if (res.sent) setSentTo(data.email);
      else if (res.error) setServerError(res.error);
    });
  };

  const termsError = errors.acceptTerms?.message;

  // Account created: it waits for the address to be confirmed.
  if (sentTo) {
    return (
      <div role="status" className="space-y-4 border-l-2 border-ok bg-white px-5 py-5 text-sm leading-relaxed">
        <p className="font-serif text-2xl text-blue-deep">{t("checkInboxTitle")}</p>
        <p className="text-ink">{t("checkInbox", { email: sentTo })}</p>
        <p className="text-muted">{t("checkInboxSpam")}</p>
        <Link href={withCallback("/connexion", callbackUrl)} className="btn btn-outline h-12 w-full">
          {t("signInLink")}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {serverError ? <ErrorBox>{errorText(serverError)}</ErrorBox> : null}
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
        {human.widget}
        <SubmitButton pending={pending} label={t("submitSignUp")} pendingLabel={t("signingUp")} />
      </form>
      <OrSeparator />
      <SwitchLink question={t("haveAccount")} label={t("signInLink")} href={withCallback("/connexion", callbackUrl)} />
    </div>
  );
}

/** `demoNote`: in demo mode without SMTP, says where the email really goes (Ethereal). */
export function ForgotPasswordForm({ turnstileSiteKey, demoNote }: { turnstileSiteKey: string; demoNote: boolean }) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const errorText = useErrorText();
  const human = useHumanCheck(turnstileSiteKey);
  const [serverError, setServerError] = useState<ServerError | null>(null);
  const [sent, setSent] = useState(false);
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema) });

  const onSubmit = (data: ForgotPasswordInput) => {
    setServerError(null);
    if (!human.token) return setServerError("captcha");
    startTransition(async () => {
      const res = await requestPasswordResetAction(data, locale, human.token ?? undefined);
      human.reset();
      if (res.ok) setSent(true);
      else if (res.error) setServerError(res.error);
    });
  };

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
          {demoNote ? <p className="text-xs text-muted">{t("forgotDemo")}</p> : null}
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          {serverError ? <ErrorBox>{errorText(serverError)}</ErrorBox> : null}
          <FormField id="email" label={t("email")} error={errors.email?.message}>
            <input type="email" autoComplete="email" inputMode="email" className="field-soft" {...register("email")} />
          </FormField>
          {human.widget}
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
