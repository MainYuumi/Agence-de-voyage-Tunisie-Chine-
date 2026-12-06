"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { FormField } from "@/components/ui/FormField";
import { updateProfile } from "@/lib/actions/account";
import { profileSchema, type ProfileFormValues, type ProfileInput } from "@/lib/validators";

const LANGS = [
  { value: "zh", label: "中文" },
  { value: "fr", label: "Français" },
  { value: "en", label: "English" },
] as const;

export function ProfileForm({ initial, email }: { initial: ProfileInput; email: string }) {
  const t = useTranslations("account");
  const a = useTranslations("auth");
  const c = useTranslations("common");
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle");
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileFormValues, unknown, ProfileInput>({ resolver: zodResolver(profileSchema), defaultValues: initial });

  const onSubmit = (data: ProfileInput) =>
    startTransition(async () => {
      const res = await updateProfile(data);
      setStatus(res.ok ? "saved" : "error");
      if (res.ok) router.refresh();
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-6 md:grid-cols-2">
      <div>
        <span className="field-label">{a("email")}</span>
        <p className="break-all border-b border-rule py-3 text-muted">{email}</p>
      </div>
      <FormField id="name" label={a("name")} error={errors.name?.message}>
        <input className="field" autoComplete="name" {...register("name")} />
      </FormField>
      <FormField id="phone" label={t("phone")} error={errors.phone?.message} optional>
        <input className="field" type="tel" autoComplete="tel" {...register("phone")} />
      </FormField>
      <FormField id="wechatId" label={t("wechatId")} error={errors.wechatId?.message} optional>
        <input className="field" autoComplete="off" {...register("wechatId")} />
      </FormField>
      <fieldset className="md:col-span-2">
        <legend className="field-label">{t("preferredLanguage")}</legend>
        <div className="flex flex-wrap gap-3">
          {LANGS.map((l) => (
            <label key={l.value} className="relative cursor-pointer">
              <input type="radio" value={l.value} className="peer sr-only" {...register("preferredLocale")} />
              <span className="inline-flex min-h-11 items-center rounded-full border border-blue-deep/40 bg-surface px-6 text-sm transition-colors hover:border-blue-deep peer-checked:border-blue-deep peer-checked:bg-blue-deep peer-checked:text-chaux peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blue-deep">
                {l.label}
              </span>
            </label>
          ))}
        </div>
        {errors.preferredLocale?.message ? <p className="field-error">{errors.preferredLocale.message}</p> : null}
      </fieldset>
      <div className="flex flex-wrap items-center gap-6 md:col-span-2">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "…" : c("save")}
        </button>
        <div aria-live="polite">
          {status === "saved" ? (
            <p className="inline-flex items-center gap-2 border border-ok/40 bg-ok/10 px-4 py-2 text-sm text-ok">
              <Check size={16} strokeWidth={2} aria-hidden />
              {t("profileSaved")}
            </p>
          ) : status === "error" ? (
            <p className="text-sm text-danger">{c("error")}</p>
          ) : null}
        </div>
      </div>
    </form>
  );
}
