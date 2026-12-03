"use server";

import { after } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { notifyContactMessage, notifyCustomRequest } from "@/lib/notifications";
import { clientIp, FORM_LIMIT, isRateLimited, recordHit } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile";
import { LOCALES } from "@/lib/constants";
import { bespokeSchema, contactSchema, type BespokeInput, type ContactInput } from "@/lib/validators";

/** `captcha`: Turnstile refused or missing; `rateLimited`: 3 messages already sent this hour from this IP. */
type Result = { ok: boolean; error?: "invalid" | "captcha" | "rateLimited"; fieldErrors?: Record<string, string> };

/** Extra fields of the public forms: `website` is a honeypot (hidden from people, filled in by naive bots). */
type Guarded = { website?: string; turnstileToken?: string };

const asLocale = (l: string) => ((LOCALES as readonly string[]).includes(l) ? l : "zh");

/** Turnstile, then 3 messages per hour and per IP. Returns the IP to count the message against. */
async function guard(scope: string, token: string | undefined): Promise<{ ip: string } | { error: "captcha" | "rateLimited" }> {
  const ip = await clientIp();
  if (!(await verifyTurnstile(token, ip))) return { error: "captcha" };
  if (await isRateLimited({ scope, ...FORM_LIMIT }, ip)) return { error: "rateLimited" };
  return { ip };
}

function invalid(issues: { path: PropertyKey[]; message: string }[]): Result {
  const fieldErrors: Record<string, string> = {};
  for (const i of issues) fieldErrors[i.path.map(String).join(".")] ??= i.message;
  return { ok: false, error: "invalid", fieldErrors };
}

export async function submitBespoke(input: BespokeInput & Guarded, locale: string): Promise<Result> {
  if (input.website) return { ok: true };
  const parsed = bespokeSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error.issues);
  const checked = await guard("form:bespoke", input.turnstileToken);
  if ("error" in checked) return { ok: false, error: checked.error };
  const d = parsed.data;
  const session = await auth();
  const loc = asLocale(locale);

  const request = await prisma.customRequest.create({
    data: {
      userId: session?.user?.id ?? null,
      name: d.name,
      email: d.email,
      phone: d.phone,
      wechatId: d.wechatId,
      startDate: !d.flexibleDates && d.startDate ? new Date(`${d.startDate}T00:00:00Z`) : null,
      endDate: !d.flexibleDates && d.endDate ? new Date(`${d.endDate}T00:00:00Z`) : null,
      flexibleDates: d.flexibleDates,
      adults: d.adults,
      children: d.children,
      interests: d.interests.join(","),
      budget: d.budget,
      guideLanguage: d.guideLanguage,
      message: d.message,
      locale: loc,
    },
    select: { id: true },
  });
  await recordHit("form:bespoke", checked.ip);
  // Emails go out once the visitor already has their answer; a failure is only logged.
  after(() => notifyCustomRequest(request.id));
  return { ok: true };
}

export async function submitContact(input: ContactInput & Guarded, locale: string): Promise<Result> {
  if (input.website) return { ok: true };
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error.issues);
  const checked = await guard("form:contact", input.turnstileToken);
  if ("error" in checked) return { ok: false, error: checked.error };
  const message = await prisma.contactMessage.create({ data: { ...parsed.data, locale: asLocale(locale) }, select: { id: true } });
  await recordHit("form:contact", checked.ip);
  after(() => notifyContactMessage(message.id));
  return { ok: true };
}
