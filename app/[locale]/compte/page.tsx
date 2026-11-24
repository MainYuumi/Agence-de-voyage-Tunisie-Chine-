import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { Link } from "@/i18n/navigation";
import { CancelBookingButton } from "@/components/account/CancelBookingButton";
import { Photo } from "@/components/ui/Photo";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { prisma } from "@/lib/prisma";
import { CANCELLATION_DAYS } from "@/lib/constants";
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

  const [t, c, s, o, p, bookings] = await Promise.all([
    getTranslations({ locale, namespace: "account" }),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "status" }),
    getTranslations({ locale, namespace: "options" }),
    getTranslations({ locale, namespace: "payment" }),
    prisma.booking.findMany({
      where: { userId: session.user.id },
      include: { tour: true, options: true, payment: true },
      orderBy: { startDate: "asc" },
    }),
  ]);

  if (bookings.length === 0) {
    return (
      <div className="max-w-xl py-10">
        <p className="lead">{t("noBookings")}</p>
        <Link href="/circuits" className="btn btn-primary mt-8">
          {t("browse")}
        </Link>
      </div>
    );
  }

  return (
    <ol className="space-y-6">
      {bookings.map((b) => {
        const canCancel = b.status !== "CANCELLED" && daysUntil(b.startDate) > CANCELLATION_DAYS;
        const past = daysUntil(b.startDate) < 0;
        return (
          <li key={b.id} className={`grid gap-6 border border-rule bg-surface p-5 md:grid-cols-[12rem_1fr] md:p-6 ${past ? "opacity-75" : ""}`}>
            <Photo src={b.tour.heroImage} locale={locale} ratio="4/3" sizes="200px" showCredit={false} />
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={b.status} label={s(b.status as "PENDING")} />
                <span className="caption tracking-[0.1em]">{b.reference}</span>
              </div>
              <h2 className="mt-3 font-serif text-3xl">
                <Link href={`/circuits/${b.tour.slug}`} className="hover:text-earth-deep">
                  {tr(b.tour, "title", locale)}
                </Link>
              </h2>
              <p className="mt-2 text-sm text-muted">
                {formatDate(b.startDate, locale)} — {formatDate(addDays(b.startDate, b.tour.durationDays - 1), locale)} ·{" "}
                {c("travelers", { count: b.travelers })} · <span className="text-ink">{formatEur(b.totalEur, locale)}</span>
              </p>

              <details className="group mt-4 text-sm">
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
  );
}
