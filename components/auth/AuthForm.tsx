"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { FormField } from "@/components/ui/FormField";
import { signInAction, signUpAction } from "@/lib/actions/auth";
import { signInSchema, signUpSchema, type SignInInput, type SignUpInput } from "@/lib/validators";

export function SignInForm({ callbackUrl }: { callbackUrl?: string }) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [serverError, setServerError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInInput>({ resolver: zodResolver(signInSchema) });

  const onSubmit = (data: SignInInput) => {
    setServerError(null);
    startTransition(async () => {
      const res = await signInAction(data, callbackUrl, locale);
      if (res?.error) setServerError(t(res.error === "invalid" ? "invalidCredentials" : res.error));
    });
  };

  const signUpHref = callbackUrl ? `/inscription?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/inscription";

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      {serverError ? (
        <p role="alert" className="border-l-2 border-danger bg-surface px-4 py-3 text-sm text-danger">
          {serverError}
        </p>
      ) : null}
      <FormField id="email" label={t("email")} error={errors.email?.message}>
        <input type="email" autoComplete="email" className="field" {...register("email")} />
      </FormField>
      <FormField id="password" label={t("password")} error={errors.password?.message}>
        <input type="password" autoComplete="current-password" className="field" {...register("password")} />
      </FormField>
      <button type="submit" className="btn btn-primary w-full" disabled={pending} aria-busy={pending}>
        {pending ? t("signingIn") : t("submitSignIn")}
        <ArrowRight size={16} strokeWidth={1.25} aria-hidden />
      </button>
      <p className="text-sm text-muted">
        {t("noAccount")}{" "}
        <Link href={signUpHref} className="link-line text-ink">
          {t("createOne")}
        </Link>
      </p>
      <p className="border-t border-rule pt-6 text-xs text-muted">{t("demo")}</p>
    </form>
  );
}

export function SignUpForm({ callbackUrl }: { callbackUrl?: string }) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [serverError, setServerError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpInput>({ resolver: zodResolver(signUpSchema) });

  const onSubmit = (data: SignUpInput) => {
    setServerError(null);
    startTransition(async () => {
      const res = await signUpAction(data, callbackUrl, locale);
      if (res?.error) setServerError(res.error === "emailTaken" ? t("emailTaken") : t("invalidCredentials"));
    });
  };

  const signInHref = callbackUrl ? `/connexion?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/connexion";

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      {serverError ? (
        <p role="alert" className="border-l-2 border-danger bg-surface px-4 py-3 text-sm text-danger">
          {serverError}
        </p>
      ) : null}
      <FormField id="name" label={t("name")} error={errors.name?.message}>
        <input type="text" autoComplete="name" className="field" {...register("name")} />
      </FormField>
      <FormField id="email" label={t("email")} error={errors.email?.message}>
        <input type="email" autoComplete="email" className="field" {...register("email")} />
      </FormField>
      <FormField id="password" label={t("password")} error={errors.password?.message} hint={t("passwordHint")}>
        <input type="password" autoComplete="new-password" className="field" {...register("password")} />
      </FormField>
      <FormField id="confirmPassword" label={t("confirmPassword")} error={errors.confirmPassword?.message}>
        <input type="password" autoComplete="new-password" className="field" {...register("confirmPassword")} />
      </FormField>
      <button type="submit" className="btn btn-primary w-full" disabled={pending} aria-busy={pending}>
        {pending ? t("signingUp") : t("submitSignUp")}
        <ArrowRight size={16} strokeWidth={1.25} aria-hidden />
      </button>
      <p className="text-sm text-muted">
        {t("haveAccount")}{" "}
        <Link href={signInHref} className="link-line text-ink">
          {t("signInLink")}
        </Link>
      </p>
    </form>
  );
}
