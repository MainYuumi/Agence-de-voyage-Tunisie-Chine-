"use server";

import { after } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { loadCatalogue } from "@/lib/ai/catalogue";
import { aiEnabled } from "@/lib/ai/config";
import { budgetBand, composeTrip, normalizeParams, paramsFromCriteria, type ComposeParams } from "@/lib/ai/compose";
import { completeCriteria, criteriaFromText, hasSignal } from "@/lib/ai/keywords";
import { COMPOSER_SYSTEM, composerUser, parseCriteria, sanitizeDescription } from "@/lib/ai/criteria";
import { AiBusyError, getProvider } from "@/lib/ai/provider";
import { guard } from "@/lib/form-guard";
import { formatEur } from "@/lib/format";
import { LOCALES } from "@/lib/constants";
import { notifyCustomRequest } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";
import { AI_COMPOSE_LIMIT, clientIp, isRateLimited, recordHit } from "@/lib/rate-limit";

/**
 * `unavailable`: AI off or the provider failed; `busy`: the provider answered 429 / 503 (free quota used up, overloaded); `unclear`: the answer did not fit the criteria; `rateLimited`: 10 compositions
 * already this hour; `invalid`: too short.
 */
export type UnderstandResult = { ok: true; params: ComposeParams } | { ok: false; error: "invalid" | "unavailable" | "busy" | "unclear" | "rateLimited" };

/**
 * Turns the visitor's sentence into composer parameters. This is the only call to the AI: the sentence is cleaned of
 * personal data and sent as data, the answer is validated by zod (lib/ai/criteria.ts). Counted before the call, so a
 * failing provider cannot be hammered either.
 */
export async function understandWish(text: string): Promise<UnderstandResult> {
  const provider = aiEnabled() ? getProvider() : null;
  if (!provider) return { ok: false, error: "unavailable" };
  const wish = sanitizeDescription(typeof text === "string" ? text : "");
  if (wish.length < 4) return { ok: false, error: "invalid" };

  const ip = await clientIp();
  if (await isRateLimited(AI_COMPOSE_LIMIT, ip)) return { ok: false, error: "rateLimited" };
  await recordHit(AI_COMPOSE_LIMIT.scope, ip);

  // What the words alone say: completes the provider's answer, and stands in for it when it fails.
  const local = criteriaFromText(wish);
  const fallback = (error: "unavailable" | "busy" | "unclear"): UnderstandResult => (hasSignal(local) ? { ok: true, params: paramsFromCriteria(local) } : { ok: false, error });
  try {
    const answer = await provider.complete({ system: COMPOSER_SYSTEM, user: composerUser(wish) });
    const criteria = parseCriteria(answer);
    return criteria ? { ok: true, params: paramsFromCriteria(completeCriteria(criteria, local)) } : fallback("unclear");
  } catch (err) {
    console.error(JSON.stringify({ event: "ai.compose.failed", message: err instanceof Error ? err.message : String(err) }));
    return fallback(err instanceof AiBusyError ? "busy" : "unavailable");
  }
}

const paramsSchema = z.object({
  regions: z.array(z.string()).max(3),
  days: z.number(),
  month: z.number().nullable(),
  adventure: z.number(),
  nature: z.number(),
  interests: z.array(z.string()).max(8),
  budgetEur: z.number().nullable(),
  travelers: z.number(),
});

const requestSchema = z.object({
  params: paramsSchema,
  name: z.string().trim().min(1, "required").max(80, "tooLong"),
  email: z.string().trim().toLowerCase().min(1, "required").email("email").max(160, "tooLong"),
  phone: z.string().trim().max(40, "tooLong").optional(),
  wechatId: z.string().trim().max(60, "tooLong").optional(),
  website: z.string().optional(),
  turnstileToken: z.string().optional(),
});
export type ComposedRequestInput = z.input<typeof requestSchema>;

export type ComposedRequestResult = { ok: boolean; error?: "invalid" | "captcha" | "rateLimited" | "empty"; fieldErrors?: Record<string, string> };

/**
 * "Receive this trip": records a tailor-made request filled in from the composition. The trip is rebuilt here from the
 * parameters (never taken from the browser), then the usual guard applies: honeypot, Turnstile, 3 sends per hour.
 */
export async function submitComposedTrip(input: ComposedRequestInput, locale: string): Promise<ComposedRequestResult> {
  if (input.website) return { ok: true };
  const parsed = requestSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[i.path.map(String).join(".")] ??= i.message;
    return { ok: false, error: "invalid", fieldErrors };
  }
  const checked = await guard("form:bespoke", parsed.data.turnstileToken);
  if ("error" in checked) return { ok: false, error: checked.error };

  const params = normalizeParams(parsed.data.params as Partial<ComposeParams>);
  // The agency reads French.
  const plan = composeTrip(await loadCatalogue("fr"), params);
  if (!plan) return { ok: false, error: "empty" };

  const lines = plan.days.map((d) => {
    const extras = d.experiences.length ? ` + ${d.experiences.map((e) => e.title).join(", ")}` : "";
    return `Jour ${d.day} · ${d.place} · ${d.title} (circuit ${d.tourSlug})${extras}`;
  });
  const message = [
    "Voyage composé sur le site (Composeur de voyage). Estimation automatique, à reprendre avec la voyageuse ou le voyageur.",
    ...lines,
    `Estimation : ${formatEur(plan.price.perTravelerEur, "fr")} par voyageur, ${formatEur(plan.price.totalEur, "fr")} pour ${params.travelers} voyageur(s), hors vols et options.`,
    params.month ? `Mois souhaité : ${params.month}.` : "",
    params.budgetEur !== null ? `Budget indiqué : ${formatEur(params.budgetEur, "fr")} par voyageur.` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const session = await auth();
  const loc = (LOCALES as readonly string[]).includes(locale) ? locale : "zh";
  const request = await prisma.customRequest.create({
    data: {
      userId: session?.user?.id ?? null,
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone || null,
      wechatId: parsed.data.wechatId || null,
      flexibleDates: true,
      adults: params.travelers,
      children: 0,
      interests: (params.interests.length ? params.interests : [plan.regions.includes("SUD") ? "desert" : "history"]).join(","),
      budget: budgetBand(plan.price.perTravelerEur),
      guideLanguage: loc === "fr" ? "fr" : "zh",
      message,
      locale: loc,
    },
    select: { id: true },
  });
  await recordHit("form:bespoke", checked.ip);
  after(() => notifyCustomRequest(request.id));
  return { ok: true };
}
