"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { sendMail } from "@/lib/mail";
import { bespokeAckEmail } from "@/lib/emails";
import { LOCALES } from "@/lib/constants";
import { bespokeSchema, contactSchema, type BespokeInput, type ContactInput } from "@/lib/validators";

type Result = { ok: boolean; error?: string; fieldErrors?: Record<string, string> };

const asLocale = (l: string) => ((LOCALES as readonly string[]).includes(l) ? l : "zh");

/** `website` is a honeypot: hidden from people, filled in by naive bots. */
export async function submitBespoke(input: BespokeInput & { website?: string }, locale: string): Promise<Result> {
  if (input.website) return { ok: true };
  const parsed = bespokeSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[i.path.join(".")] ??= i.message;
    return { ok: false, error: "invalid", fieldErrors };
  }
  const d = parsed.data;
  const session = await auth();
  const loc = asLocale(locale);

  await prisma.customRequest.create({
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
  });
  await sendMail(bespokeAckEmail({ locale: loc, to: d.email, name: d.name }));
  return { ok: true };
}

export async function submitContact(input: ContactInput & { website?: string }, locale: string): Promise<Result> {
  if (input.website) return { ok: true };
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[i.path.join(".")] ??= i.message;
    return { ok: false, error: "invalid", fieldErrors };
  }
  await prisma.contactMessage.create({ data: { ...parsed.data, locale: asLocale(locale) } });
  return { ok: true };
}
