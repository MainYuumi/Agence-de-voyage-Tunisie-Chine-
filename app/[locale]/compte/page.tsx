import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { Link } from "@/i18n/navigation";
import { BookingTimeline, bookingStep } from "@/components/account/BookingTimeline";
import { CancelBookingButton } from "@/components/account/CancelBookingButton";
import { TourMiniMap } from "@/components/account/TourMiniMap";
import { Photo } from "@/components/ui/Photo";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { aiEnabled } from "@/lib/ai/config";
import { prisma } from "@/lib/prisma";
import { canCancelOnline } from "@/lib/booking-rules";
import { addDays, daysUntil, formatDate, formatEur } from "@/lib/format";
import { tr } from "@/lib/localized";
import { buildMetadata } from "@/lib/site";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "account" });
  return buildMetadata({ locale, path: "/compte", title: t("metaTitle"), description: t("metaTitle"), noIndex: true });
}

export default async function BookingsPage({ params }: Props) {
  const { locale } = await params;
  const session = await auth();
  if (!session?.user) return null;
  const userId = session.user.id;

  const [t, c, s, o, p, bookings, openRequests, favorites] = await Promise.all([
    getTranslations({ locale, namespace: "account" }),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "status" }),
    getTranslations({ locale, namespace: "options" }),
    getTranslations({ locale, namespace: "payment" }),
    prisma.booking.findMany({
      where: { userId },
      include: { tour: true, options: true, payment: true },
      orderBy: { startDate: "asc" },
    }),
    prisma.customRequest.count({ where: { userId, status: "NEW" } }),
    prisma.wishlist.count({ where: { userId, tour: { published: true } } }),
  ]);

  // The next trip: the nearest departure that is not cancelled.
  const next = bookings.find((b) => b.status !== "CANCELLED" && daysUntil(b.startDate) >= 0) ?? null;
  const nextDays = next ? await prisma.tourDay.findMany({ where: { tourId: next.tourId }, orderBy: { dayNumber: "asc" }, select: { lat: true, lng: true } }) : [];
  const timelineLabels: [string, string, string, string] = [t("tlRequested"), t("tlConfirmed"), t("tlTraveling"), t("tlCompleted")];

  return (
    <div className="space-y-14">
      {/* Next trip: a boarding pass */}
      <section aria-labelledby="next-trip">
        <h2 id="next-trip" className="font-serif text-3xl md:text-4xl">
          {t("nextTrip")}
        </h2>
        {next ? (
          <div className="mt-6 grid lg:grid-cols-[1fr_0_17rem]">
            <div className="pass-main grid gap-6 p-5 sm:grid-cols-[11rem_1fr] md:p-7">
              <div className="mx-auto w-44 overflow-hidden rounded-t-full border border-blue-deep p-1.5 sm:mx-0 sm:w-full">
                <div className="overflow-hidden rounded-t-full">
                  <Photo src={next.tour.heroImage} locale={locale} ratio="4/5" sizes="180px" showCredit={false} />
                </div>
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <StatusBadge status={next.status} label={s(next.status as "PENDING")} />
                  <span className="caption tracking-[0.1em]">{next.reference}</span>
                </div>
                <h3 className="mt-3 font-serif text-3xl leading-tight [overflow-wrap:anywhere] md:text-4xl">{tr(next.tour, "title", locale)}</h3>
                <p className="mt-3 text-sm text-muted">
                  {t("tripDates", { start: formatDate(next.startDate, locale), end: formatDate(addDays(next.startDate, next.tour.durationDays - 1), locale) })}
                </p>
                <p className="mt-1 text-sm text-muted">
                  {c("travelers", { count: next.travelers })} · {c("days", { count: next.tour.durationDays })}
                </p>
                <p className="mt-5 font-serif text-5xl leading-none text-blue-deep" aria-live="polite">
                  {daysUntil(next.startDate) === 0 ? t("departsToday") : t("countdown", { n: daysUntil(next.startDate) })}
                </p>
              </div>
            </div>
            <div className="pass-perforation" aria-hidden />
            <div className="pass-stub flex flex-col p-5">
              <div className="aspect-[4/3] overflow-hidden border border-rule lg:aspect-auto lg:flex-1 lg:min-h-40">
                <TourMiniMap stops={nextDays} label={`${t("stages")} : ${tr(next.tour, "title", locale)}`} />
              </div>
              <Link href={next.status === "PENDING" ? `/reservation/${next.reference}/paiement` : `/reservation/${next.reference}/confirmation`} className="btn btn-primary mt-4 w-full justify-center">
                {next.status === "PENDING" ? t("pay") : t("seeDetail")}
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-6 grid items-center gap-8 border border-blue-deep/60 bg-surface p-7 md:grid-cols-[1fr_auto] md:p-10">
            <div>
              <p className="font-serif text-3xl">{t("noTripTitle")}</p>
              <p className="mt-3 max-w-xl text-muted">{t("noTripBody")}</p>
            </div>
            <Link href={aiEnabled() ? "/composer" : "/sur-mesure"} className="btn btn-primary justify-self-start md:justify-self-end">
              {t("composeTrip")}
            </Link>
          </div>
        )}
      </section>

      {/* Key figures */}
      <section aria-label={t("bookings")}>
        <dl className="grid gap-4 sm:grid-cols-3">
          {[
            [t("kpiBookings"), bookings.length, "/compte"],
            [t("kpiRequests"), openRequests, "/compte/demandes"],
            [t("kpiWishlist"), favorites, "/compte/favoris"],
          ].map(([label, value, href]) => (
            <Link key={String(label)} href={String(href)} className="block border border-rule bg-surface p-6 transition-colors hover:border-blue-deep">
              <dt className="caption">{label}</dt>
              <dd className="mt-3 font-serif text-5xl leading-none text-blue-deep">{value}</dd>
            </Link>
          ))}
        </dl>
      </section>

      {/* Bookings */}
      <section aria-labelledby="my-bookings">
        <h2 id="my-bookings" className="font-serif text-3xl md:text-4xl">
          {t("bookings")}
        </h2>
        {bookings.length === 0 ? (
          <div className="mt-6 max-w-xl">
            <p className="lead">{t("noBookings")}</p>
            <Link href="/circuits" className="btn btn-primary mt-8">
              {t("browse")}
            </Link>
          </div>
        ) : (
          <ol className="mt-6 space-y-6">
            {bookings.map((b) => {
              const canCancel = canCancelOnline(b);
              const untilEnd = daysUntil(addDays(b.startDate, b.tour.durationDays - 1));
              const past = daysUntil(b.startDate) < 0 && untilEnd < 0;
              const step = bookingStep(b.status, daysUntil(b.startDate), untilEnd);
              return (
                <li key={b.id} className={`grid gap-6 border border-rule bg-surface p-5 md:grid-cols-[12rem_1fr] md:p-6 ${past ? "opacity-80" : ""}`}>
                  <div className="mx-auto w-40 overflow-hidden rounded-t-full border border-blue-deep p-1.5 md:mx-0 md:w-full">
                    <div className="overflow-hidden rounded-t-full">
                      <Photo src={b.tour.heroImage} locale={locale} ratio="4/5" sizes="200px" showCredit={false} />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <StatusBadge status={b.status} label={s(b.status as "PENDING")} />
                      <span className="caption tracking-[0.1em]">{b.reference}</span>
                    </div>
                    <h3 className="mt-3 font-serif text-3xl [overflow-wrap:anywhere]">
                      <Link href={`/circuits/${b.tour.slug}`} className="hover:text-earth-deep">
                        {tr(b.tour, "title", locale)}
                      </Link>
                    </h3>
                    <p className="mt-2 text-sm text-muted">
                      {formatDate(b.startDate, locale)} — {formatDate(addDays(b.startDate, b.tour.durationDays - 1), locale)} · {c("travelers", { count: b.travelers })} ·{" "}
                      <span className="text-ink">{formatEur(b.totalEur, locale)}</span>
                    </p>

                    {step !== null ? (
                      <div className="mt-6 max-w-lg">
                        <BookingTimeline current={step} labels={timelineLabels} label={t("tlLabel")} />
                      </div>
                    ) : null}

                    <details className="group mt-5 text-sm">
                      <summary className="link-quiet inline cursor-pointer list-none text-muted hover:text-ink">{t("details")}</summary>
                      <dl className="mt-4 grid max-w-md gap-2">
                        <div className="flex justify-between gap-4">
                          <dt className="text-muted">{o("base")}</dt>
                          <dd>{formatEur(b.baseEur, locale)}</dd>
                        </div>
                        {b.options.map((opt) => (
                          <div key={opt.id} className="flex justify-between gap-4">
                            <dt className="text-muted">
                              {o(opt.code as "MANDARIN_GUIDE")} × {opt.quantity}
                            </dt>
                            <dd>{formatEur(opt.totalEur, locale)}</dd>
                          </div>
                        ))}
                        {b.payment?.method ? (
                          <div className="flex justify-between gap-4 border-t border-rule pt-2">
                            <dt className="text-muted">{p(b.payment.method as "WECHAT")}</dt>
                            <dd>{b.payment.paidAt ? formatDate(b.payment.paidAt, locale) : ""}</dd>
                          </div>
                        ) : null}
                        <div className="text-xs text-muted">{t("bookedOn", { date: formatDate(b.createdAt, locale) })}</div>
                      </dl>
                    </details>

                    <div className="mt-5 flex flex-wrap items-start gap-6">
                      {b.status === "PENDING" ? (
                        <Link href={`/reservation/${b.reference}/paiement`} className="btn btn-primary btn-sm">
                          {t("pay")}
                        </Link>
                      ) : null}
                      {canCancel ? (
                        <CancelBookingButton reference={b.reference} />
                      ) : b.status !== "CANCELLED" && !past ? (
                        <p className="max-w-sm text-xs text-muted">{t("cancelNotAllowed")}</p>
                      ) : null}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}
