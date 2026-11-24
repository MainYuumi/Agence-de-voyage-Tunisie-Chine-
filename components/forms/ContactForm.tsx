"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { FormField } from "@/components/ui/FormField";
import { submitContact } from "@/lib/actions/forms";
import { contactSchema, type ContactInput } from "@/lib/validators";

export function ContactForm({ defaults }: { defaults: Partial<ContactInput> }) {
  const t = useTranslations("contact");
  const c = useTranslations("common");
  const locale = useLocale();
  const [state, setState] = useState<"idle" | "sent" | "error">("idle");
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactInput>({ resolver: zodResolver(contactSchema), defaultValues: defaults });

  const onSubmit = (data: ContactInput) => {
    const website = (document.getElementById("contact-website") as HTMLInputElement | null)?.value ?? "";
    startTransition(async () => {
      const res = await submitContact({ ...data, website }, locale);
      if (res.ok) {
        setState("sent");
        reset({ ...defaults, subject: "", message: "" });
      } else setState("error");
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-6 sm:grid-cols-2">
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <FormField id="c-name" label={t("name")} error={errors.name?.message}>
        <input className="field" autoComplete="name" {...register("name")} />
      </FormField>
      <FormField id="c-email" label={t("email")} error={errors.email?.message}>
        <input type="email" className="field" autoComplete="email" {...register("email")} />
      </FormField>
      <FormField id="c-wechat" label={t("wechatId")} error={errors.wechatId?.message} optional>
        <input className="field" autoComplete="off" {...register("wechatId")} />
      </FormField>
      <FormField id="c-subject" label={t("subject")} error={errors.subject?.message}>
        <input className="field" {...register("subject")} />
      </FormField>
      <FormField id="c-message" label={t("message")} error={errors.message?.message} className="sm:col-span-2">
        <textarea className="field min-h-40" {...register("message")} />
      </FormField>
      <div className="flex flex-wrap items-center gap-6 sm:col-span-2">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? c("sending") : t("submit")}
        </button>
        <p aria-live="polite" className={`text-sm ${state === "error" ? "text-danger" : "text-ok"}`}>
          {state === "sent" ? t("success") : state === "error" ? c("error") : ""}
        </p>
      </div>
    </form>
  );
}
