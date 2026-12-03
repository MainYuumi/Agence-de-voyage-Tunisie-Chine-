"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid max-w-2xl gap-6 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <span className="field-label">{a("email")}</span>
        <p className="border-b border-rule py-3 text-muted">{email}</p>
      </div>
      <FormField id="name" label={a("name")} error={errors.name?.message} className="sm:col-span-2">
        <input className="field" autoComplete="name" {...register("name")} />
      </FormField>
      <FormField id="phone" label={t("phone")} error={errors.phone?.message} optional>
        <input className="field" type="tel" autoComplete="tel" {...register("phone")} />
      </FormField>
      <FormField id="wechatId" label={t("wechatId")} error={errors.wechatId?.message} optional>
        <input className="field" autoComplete="off" {...register("wechatId")} />
      </FormField>
      <FormField id="preferredLocale" label={t("preferredLanguage")} error={errors.preferredLocale?.message}>
        <select className="field" {...register("preferredLocale")}>
          {LANGS.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label}
            </option>
          ))}
        </select>
      </FormField>
      <div className="flex items-center gap-6 sm:col-span-2">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "…" : c("save")}
        </button>
        <p aria-live="polite" className={`text-sm ${status === "error" ? "text-danger" : "text-ok"}`}>
          {status === "saved" ? t("profileSaved") : status === "error" ? c("error") : ""}
        </p>
      </div>
    </form>
  );
}
