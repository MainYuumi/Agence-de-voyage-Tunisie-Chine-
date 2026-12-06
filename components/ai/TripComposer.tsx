"use client";

import Image from "next/image";
import { useEffect, useId, useMemo, useRef, useState, useTransition } from "react";
import { animate, AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Minus, Plus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { HANDOFF_KEY } from "./handoff";
import { Letter, type Postcard } from "./Letter";
import { Turnstile, type TurnstileHandle } from "@/components/forms/Turnstile";
import { JourneyMap } from "@/components/map/JourneyMap";
import { FormField } from "@/components/ui/FormField";
import { submitComposedTrip, understandWish } from "@/lib/actions/ai";
import { composeTrip, LIMITS, type Catalogue, type ComposeParams } from "@/lib/ai/compose";
import { INTERESTS, MAX_TRAVELERS, REGIONS, type Interest, type Region } from "@/lib/constants";
import { formatCny, formatEur, pad2, toIntlLocale } from "@/lib/format";

const NOTE_KEYS = { heatSouth: "noteHeatSouth", snowNorth: "noteSnowNorth", goodSeason: "noteGoodSeason" } as const;

/** The price counts up to its value (text only: no layout, no transform). Shown at once when motion is reduced. */
function AssembledPrice({ value, locale, reduce }: { value: number; locale: string; reduce: boolean }) {
  const [shown, setShown] = useState(value);
  const previous = useRef(value);
  useEffect(() => {
    if (reduce) {
      setShown(value);
      previous.current = value;
      return;
    }
    const controls = animate(previous.current === value ? 0 : previous.current, value, {
      duration: 1.6,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => setShown(Math.round(v)),
      onComplete: () => {
        previous.current = value;
        setShown(value);
      },
    });
    return () => {
      previous.current = value;
      controls.stop();
    };
  }, [value, reduce]);
  return <>{formatEur(shown, locale)}</>;
}

export function TripComposer({
  catalogue,
  turnstileSiteKey,
  postcards,
  aiNote = true,
}: {
  catalogue: Catalogue;
  turnstileSiteKey: string;
  postcards: Postcard[];
  aiNote?: boolean;
}) {
  const t = useTranslations("composer");
  const tr = useTranslations("regions");
  const ti = useTranslations("interests");
  const c = useTranslations("common");
  const locale = useLocale();
  const reduce = useReducedMotion() ?? false;

  const [text, setText] = useState("");
  const [params, setParams] = useState<ComposeParams | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [revealKey, setRevealKey] = useState(0);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const ticketRef = useRef<HTMLElement>(null);
  const [ticketSeen, setTicketSeen] = useState(true);
  const [openSignal, setOpenSignal] = useState(0);

  const plan = useMemo(() => (params ? composeTrip(catalogue, params) : null), [catalogue, params]);

  const compose = (wish: string) => {
    setError(null);
    startTransition(async () => {
      const res = await understandWish(wish);
      if (!res.ok) {
        const key = { invalid: "errorInvalid", unavailable: "errorUnavailable", busy: "errorBusy", unclear: "errorUnclear", rateLimited: "errorRateLimited" } as const;
        return setError(t(key[res.error]));
      }
      setParams(res.params);
      setRevealKey((k) => k + 1);
      setTimeout(() => titleRef.current?.focus(), 50);
    });
  };

  // A sentence typed on the home page.
  const handoff = useRef(false);
  useEffect(() => {
    if (handoff.current) return;
    handoff.current = true;
    const wish = sessionStorage.getItem(HANDOFF_KEY);
    if (!wish) return;
    sessionStorage.removeItem(HANDOFF_KEY);
    setText(wish);
    compose(wish);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The compact ticket pinned to the bottom of a phone screen shows only while the full ticket is out of sight.
  useEffect(() => {
    const el = ticketRef.current;
    if (!el || !plan) return;
    const io = new IntersectionObserver(([entry]) => setTicketSeen(entry.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, [plan]);

  const update = (patch: Partial<ComposeParams>) => setParams((p) => (p ? { ...p, ...patch } : p));
  const monthName = (m: number) => new Intl.DateTimeFormat(toIntlLocale(locale), { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2026, m - 1, 1)));

  const toggleRegion = (r: Region) => {
    if (!plan || !params) return;
    const current = params.regions.length ? params.regions : plan.regions;
    update({ regions: current.includes(r) ? current.filter((x) => x !== r) : [...current, r] });
  };
  const toggleInterest = (i: Interest) => {
    if (!params) return;
    update({ interests: params.interests.includes(i) ? params.interests.filter((x) => x !== i) : [...params.interests, i].slice(-4) });
  };

  const stops = useMemo(() => plan?.days.map((d) => ({ lat: d.lat, lng: d.lng, place: d.place, day: d.day })) ?? [], [plan]);
  const mapLabel = t("mapLabel");

  return (
    <div>
      <Letter text={text} onText={setText} onCompose={compose} pending={pending} error={error} postcards={postcards} />
      {aiNote ? <p className="mx-auto mt-8 max-w-[900px] text-xs text-muted">{t("aiNote")}</p> : null}

      {!params ? (
        <div className="mx-auto mt-16 max-w-md">
          <JourneyMap stops={[]} drawKey={0} animate={false} label={mapLabel} stepLabel={() => ""} empty={t("emptyMap")} />
        </div>
      ) : null}

      {params && !plan ? (
        <p role="status" className="mt-12 border border-rule bg-surface p-6 text-muted">
          {t("noMatch")}
        </p>
      ) : null}

      {params && plan ? (
        <div className="mt-20 grid gap-10 pb-28 md:pb-0 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-14">
          {/* The map */}
          <section aria-labelledby="plan-title" className="min-w-0 lg:col-span-7 lg:col-start-1 lg:row-start-1">
            <h2 id="plan-title" ref={titleRef} tabIndex={-1} className="display-md outline-none">
              {t("planTitle")}
            </h2>
            <p className="caption mt-3">
              {plan.regions.map((r) => tr(r)).join(" · ")} · {t("durationValue", { count: plan.days.length })}
            </p>
            <div className="mt-8">
              <div role="region" aria-label={mapLabel}>
                <JourneyMap stops={stops} drawKey={revealKey} animate={!reduce} label={mapLabel} stepLabel={(s) => t("mapStep", { n: s.day, place: s.place })} />
              </div>
            </div>
            {plan.seasonNotes.map((n) => (
              <p key={n} className="mt-4 border-l-2 border-blue pl-4 text-sm text-muted">
                {t(NOTE_KEYS[n])}
              </p>
            ))}
            {plan.shortBy > 0 ? (
              <p role="status" className="mt-4 border-l-2 border-ceramic pl-4 text-sm text-ink">
                {t("shortBy", { count: plan.shortBy })}
              </p>
            ) : null}
          </section>

          {/* The ticket: beside the map on a large screen (sticky), after it on a phone */}
          <aside ref={ticketRef} id="ticket" className="min-w-0 lg:col-span-5 lg:col-start-8 lg:row-span-3 lg:row-start-1 lg:self-start lg:sticky lg:top-24">
            <div className="lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:overscroll-contain lg:pb-1">
              <div className="ticket-top px-6 pb-7 pt-6">
                <p className="caption">{t("ticketHeading")}</p>
                <p className="mt-3 font-serif text-3xl leading-tight">{plan.regions.map((r) => tr(r)).join(" · ")}</p>
                <p className="mt-2 text-sm text-muted">
                  {t("durationValue", { count: plan.days.length })} · {c("travelers", { count: params.travelers })}
                </p>
              </div>
              <div className="ticket-perforation" aria-hidden />
              <section aria-labelledby="price-title" className="ticket-bottom px-6 pb-6 pt-7">
                <h2 id="price-title" className="caption">
                  {t("priceTitle")}
                </h2>
                <p className="mt-3 font-serif text-5xl leading-none" aria-live="polite">
                  <AssembledPrice value={plan.price.perTravelerEur} locale={locale} reduce={reduce} />
                </p>
                <p className="mt-2 text-sm text-muted">
                  {t("perTraveler")} · {c("indicative", { amount: formatCny(plan.price.perTravelerEur, locale) })}
                </p>
                <p className="mt-5 border-t border-rule pt-4 text-sm">
                  {formatEur(plan.price.totalEur, locale)} <span className="text-muted">{t("forTravelers", { count: params.travelers })}</span>
                </p>
                {plan.overBudget ? (
                  <p role="status" className="mt-4 text-sm text-danger">
                    {t("overBudget")}
                  </p>
                ) : null}
                <p className="mt-4 text-xs text-muted">{t("priceNote")}</p>
                <ReceiveTrip params={params} turnstileSiteKey={turnstileSiteKey} openSignal={openSignal} />
              </section>
            </div>
          </aside>

          {/* Refine */}
          <details className="group min-w-0 border border-rule bg-surface lg:col-span-7 lg:col-start-1 lg:row-start-2">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 marker:hidden [&::-webkit-details-marker]:hidden">
              <span>
                <span className="block font-serif text-2xl">{t("refineTitle")}</span>
                <span className="block text-sm text-muted">{t("tuneLead")}</span>
              </span>
              <ChevronDown size={22} strokeWidth={1.25} aria-hidden className="shrink-0 text-blue-deep transition-transform duration-500 group-open:rotate-180 motion-reduce:transition-none" />
            </summary>
            <div className="space-y-7 border-t border-rule px-5 pb-7 pt-6">
              <fieldset>
                <legend className="field-label">{t("regionsLabel")}</legend>
                <div className="flex flex-wrap gap-2">
                  {REGIONS.map((r) => (
                    <button
                      key={r}
                      type="button"
                      aria-pressed={plan.regions.includes(r)}
                      onClick={() => toggleRegion(r)}
                      className={`rounded-full border px-4 py-2 text-sm transition-colors ${plan.regions.includes(r) ? "border-blue-deep bg-blue-deep text-chaux" : "border-rule bg-surface hover:border-blue"}`}
                    >
                      {tr(r)}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="grid gap-7 md:grid-cols-2">
                <Slider label={t("durationLabel")} value={params.days} min={LIMITS.minDays} max={LIMITS.maxDays} step={1} onChange={(days) => update({ days })} display={t("durationValue", { count: params.days })} />
                <Slider
                  label={t("budgetLabel")}
                  value={params.budgetEur ?? LIMITS.maxBudget}
                  min={LIMITS.minBudget}
                  max={LIMITS.maxBudget}
                  step={LIMITS.budgetStep}
                  onChange={(v) => update({ budgetEur: v >= LIMITS.maxBudget ? null : v })}
                  display={params.budgetEur === null ? t("budgetNone") : formatEur(params.budgetEur, locale)}
                />
                <Slider label={t("paceLabel")} value={params.adventure} min={0} max={100} step={5} onChange={(adventure) => update({ adventure })} ends={[t("paceCalm"), t("paceAdventure")]} />
                <Slider label={t("focusLabel")} value={params.nature} min={0} max={100} step={5} onChange={(nature) => update({ nature })} ends={[t("focusCulture"), t("focusNature")]} />
              </div>

              <div className="grid gap-7 md:grid-cols-2">
                <div>
                  <span className="field-label" id="travelers-label">
                    {t("travelersLabel")}
                  </span>
                  <div className="flex max-w-[11rem] items-center border border-rule bg-surface" role="group" aria-labelledby="travelers-label">
                    <button type="button" className="flex h-11 w-11 items-center justify-center disabled:opacity-30" disabled={params.travelers <= 1} onClick={() => update({ travelers: params.travelers - 1 })} aria-label={`${t("travelersLabel")} −1`}>
                      <Minus size={16} strokeWidth={1.25} aria-hidden />
                    </button>
                    <output className="flex-1 text-center font-serif text-xl" aria-live="polite">
                      {params.travelers}
                    </output>
                    <button type="button" className="flex h-11 w-11 items-center justify-center disabled:opacity-30" disabled={params.travelers >= MAX_TRAVELERS} onClick={() => update({ travelers: params.travelers + 1 })} aria-label={`${t("travelersLabel")} +1`}>
                      <Plus size={16} strokeWidth={1.25} aria-hidden />
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="month" className="field-label">
                    {t("monthLabel")}
                  </label>
                  <select id="month" className="field" value={params.month ?? ""} onChange={(e) => update({ month: e.target.value ? Number(e.target.value) : null })}>
                    <option value="">{t("monthNone")}</option>
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <option key={m} value={m}>
                        {monthName(m)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <fieldset>
                <legend className="field-label">{t("interestsLabel")}</legend>
                <div className="flex flex-wrap gap-2">
                  {INTERESTS.map((i) => (
                    <button
                      key={i}
                      type="button"
                      aria-pressed={params.interests.includes(i)}
                      onClick={() => toggleInterest(i)}
                      className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${params.interests.includes(i) ? "border-blue-deep bg-blue-deep text-chaux" : "border-rule bg-surface hover:border-blue"}`}
                    >
                      {ti(i)}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
          </details>

          {/* The days: a vertical timeline */}
          <section className="min-w-0 lg:col-span-7 lg:col-start-1 lg:row-start-3">
            <ol
              key={revealKey}
              aria-label={t("planTitle")}
              className="relative space-y-12 before:absolute before:bottom-3 before:left-[1.35rem] before:top-3 before:w-px before:bg-blue-deep/30 sm:before:left-[1.6rem]"
            >
              {plan.days.map((d, i) => (
                <motion.li
                  key={`${d.tourSlug}-${d.day}`}
                  initial={reduce ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.9, ease: [0.22, 0.61, 0.36, 1] }}
                  className="relative grid grid-cols-[2.75rem_1fr] gap-4 sm:grid-cols-[3.25rem_1fr] sm:gap-6"
                >
                  <span className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full border border-blue-deep bg-surface font-serif text-xl text-blue-deep sm:h-[3.25rem] sm:w-[3.25rem] sm:text-2xl" aria-hidden>
                    {d.day}
                  </span>
                  <div className="grid min-w-0 gap-5 sm:grid-cols-[10rem_1fr]">
                    <div className="relative aspect-[4/5] w-40 overflow-hidden rounded-t-full bg-rule/40 sm:w-full">
                      <AnimatePresence initial={false}>
                        <motion.div key={d.photo.src} className="absolute inset-0" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.4 }}>
                          {d.photo.src ? <Image src={d.photo.src} alt={d.photo.alt} fill sizes="160px" className="object-cover" /> : null}
                        </motion.div>
                      </AnimatePresence>
                    </div>
                    <div className="min-w-0">
                      <p className="index-num">{t("dayLabel", { n: pad2(d.day) })}</p>
                      <h3 className="mt-1 font-serif text-3xl leading-tight [overflow-wrap:anywhere]">{d.place}</h3>
                      <p className="mt-1 text-sm text-muted">{d.title}</p>
                      <p className="mt-3 text-sm text-ink">{i === plan.days.length - 1 ? t("departure") : t("nightAt", { place: d.place })}</p>
                      {d.lodging && i < plan.days.length - 1 ? <p className="mt-1 text-sm text-muted">{t("nightAddress", { name: d.lodging })}</p> : null}
                      <p className="mt-3 text-xs text-muted">
                        <Link href={`/circuits/${d.tourSlug}`} className="link-line">
                          {t("fromCircuit", { title: plan.tours.find((x) => x.slug === d.tourSlug)?.title ?? "" })}
                        </Link>
                      </p>
                      {d.experiences.length ? <p className="mt-2 text-xs text-ink">{t("withExperiences", { list: d.experiences.map((e) => e.title).join(", ") })}</p> : null}
                    </div>
                  </div>
                </motion.li>
              ))}
            </ol>
          </section>

          {/* Compact ticket, pinned to the bottom of a phone screen while the full ticket is out of sight */}
          {!ticketSeen ? (
            <div data-testid="ticket-bar" className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-blue-deep bg-surface px-5 py-3 md:hidden">
              <p className="min-w-0">
                <span className="block font-serif text-2xl leading-none">{formatEur(plan.price.perTravelerEur, locale)}</span>
                <span className="block truncate text-xs text-muted">{t("perTraveler")}</span>
              </p>
              <button
                type="button"
                className="btn btn-primary shrink-0"
                onClick={() => {
                  setOpenSignal((n) => n + 1);
                  ticketRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
                }}
              >
                {t("receiveCta")}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  display,
  ends,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  display?: string;
  ends?: [string, string];
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="field-label !mb-0">
          {label}
        </label>
        {display ? <output htmlFor={id} className="text-sm text-ink">{display}</output> : null}
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-3 h-6 w-full cursor-pointer accent-blue" />
      {ends ? (
        <div className="flex justify-between text-xs text-muted" aria-hidden>
          <span>{ends[0]}</span>
          <span>{ends[1]}</span>
        </div>
      ) : null}
    </div>
  );
}

/** "Receive this trip": a tailor-made request filled in from the composition (Turnstile + the usual send limit). */
function ReceiveTrip({ params, turnstileSiteKey, openSignal }: { params: ComposeParams; turnstileSiteKey: string; openSignal: number }) {
  const t = useTranslations("composer");
  const c = useTranslations("common");
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [values, setValues] = useState({ name: "", email: "", phone: "", wechatId: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const turnstile = useRef<TurnstileHandle>(null);
  const [pending, startTransition] = useTransition();

  // The compact ticket on a phone asks for the form.
  useEffect(() => {
    if (openSignal > 0) setOpen(true);
  }, [openSignal]);

  if (done) {
    return (
      <div className="mt-6 border-t border-rule pt-5" role="status">
        <p className="font-serif text-xl">{t("receiveSuccessTitle")}</p>
        <p className="mt-2 text-sm text-muted">{t("receiveSuccessBody")}</p>
      </div>
    );
  }

  if (!open) {
    return (
      <button type="button" className="btn btn-primary mt-6 w-full justify-center" onClick={() => setOpen(true)}>
        {t("receiveCta")}
      </button>
    );
  }

  const set = (name: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement>) => setValues((v) => ({ ...v, [name]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const next: Record<string, string> = {};
    if (!values.name.trim()) next.name = "required";
    if (!values.email.trim()) next.email = "required";
    else if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) next.email = "email";
    setErrors(next);
    if (Object.keys(next).length) return;
    if (!token) return setServerError(c("captcha"));
    const website = (document.getElementById("composer-website") as HTMLInputElement | null)?.value ?? "";
    startTransition(async () => {
      const res = await submitComposedTrip({ params, ...values, website, turnstileToken: token }, locale);
      if (res.ok) return setDone(true);
      turnstile.current?.reset();
      if (res.fieldErrors) setErrors(res.fieldErrors);
      setServerError(res.error === "captcha" ? c("captcha") : res.error === "rateLimited" ? c("rateLimited") : res.error === "empty" ? t("receiveEmpty") : c("error"));
    });
  };

  return (
    <form noValidate onSubmit={submit} className="mt-6 border-t border-rule pt-5">
      <h3 className="font-serif text-xl">{t("receiveTitle")}</h3>
      <p className="mt-1 text-sm text-muted">{t("receiveLead")}</p>
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="composer-website">Website</label>
        <input id="composer-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="mt-5 space-y-4">
        <FormField id="receive-name" label={t("name")} error={errors.name}>
          <input className="field" autoComplete="name" value={values.name} onChange={set("name")} />
        </FormField>
        <FormField id="receive-email" label={t("email")} error={errors.email}>
          <input type="email" className="field" autoComplete="email" value={values.email} onChange={set("email")} />
        </FormField>
        <FormField id="receive-phone" label={t("phone")} error={errors.phone} optional>
          <input type="tel" className="field" autoComplete="tel" value={values.phone} onChange={set("phone")} />
        </FormField>
        <FormField id="receive-wechat" label={t("wechatId")} error={errors.wechatId} optional>
          <input className="field" autoComplete="off" value={values.wechatId} onChange={set("wechatId")} />
        </FormField>
        <Turnstile ref={turnstile} siteKey={turnstileSiteKey} locale={locale} onToken={setToken} />
      </div>
      {serverError ? (
        <p role="alert" className="field-error">
          {serverError}
        </p>
      ) : null}
      <button type="submit" className="btn btn-primary mt-5 w-full justify-center" disabled={pending}>
        {pending ? c("sending") : t("receiveSubmit")}
      </button>
    </form>
  );
}
