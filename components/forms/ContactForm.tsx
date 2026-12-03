"use client";

import { useRef, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { FormField } from "@/components/ui/FormField";
import { Turnstile, type TurnstileHandle } from "@/components/forms/Turnstile";
import { submitContact } from "@/lib/actions/forms";
import { contactSchema, type ContactFormValues, type ContactInput } from "@/lib/validators";

export function ContactForm({ defaults, turnstileSiteKey }: { defaults: Partial<ContactInput>; turnstileSiteKey: string }) {
  const t = useTranslations("contact");
  const c = useTranslations("common");
  const locale = useLocale();
  const [state, setState] = useState<"idle" | "sent" | "error" | "captcha" | "rateLimited">("idle");
  const [token, setToken] = useState<string | null>(null);
  const turnstile = useRef<TurnstileHandle>(null);
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues, unknown, ContactInput>({ resolver: zodResolver(contactSchema), defaultValues: defaults });

  const onSubmit = (data: ContactInput) => {
    const website = (document.getElementById("contact-website") as HTMLInputElement | null)?.value ?? "";
    if (!token) return setState("captcha");
    startTransition(async () => {
      const res = await submitContact({ ...data, website, turnstileToken: token }, locale);
      // A token works once: ask for a new one whatever the outcome.
      turnstile.current?.reset();
      if (res.ok) {
        setState("sent");
        reset({ ...defaults, subject: "", message: "" });
      } else setState(res.error === "captcha" || res.error === "rateLimited" ? res.error : "error");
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
      <div className="sm:col-span-2">
        <Turnstile ref={turnstile} siteKey={turnstileSiteKey} locale={locale} onToken={setToken} />
      </div>
      <div className="flex flex-wrap items-center gap-6 sm:col-span-2">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? c("sending") : t("submit")}
        </button>
        <p aria-live="polite" className={`text-sm ${state === "sent" ? "text-ok" : "text-danger"}`}>
          {state === "sent" ? t("success") : state === "idle" ? "" : c(state)}
        </p>
      </div>
    </form>
  );
}
