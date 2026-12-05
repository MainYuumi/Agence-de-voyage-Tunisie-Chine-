import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { Link, redirect } from "@/i18n/navigation";
import { Steps } from "@/components/booking/Steps";
import { Photo } from "@/components/ui/Photo";
import { prisma } from "@/lib/prisma";
import { addDays, formatCny, formatDate, formatEur, pad2 } from "@/lib/format";
import { tr } from "@/lib/localized";
import { buildMetadata } from "@/lib/site";

// Personal page: depends on the visitor's session, so never built ahead or cached.
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string; reference: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, reference } = await params;
  const t = await getTranslations({ locale, namespace: "booking" });
  return buildMetadata({
    locale,
    path: `/reservation/${reference}/confirmation`,
    title: t("confirmationTitle"),
    description: t("confirmationLead"),
    noIndex: true,
  });
}

export default async function ConfirmationPage({ params }: Props) {
  const { locale, reference } = await params;
  const session = await auth();
  if (!session?.user) return redirect({ href: "/connexion", locale });

  const booking = await prisma.booking.findFirst({
    where: { reference, userId: session.user.id },
    include: { tour: true, payment: true },
  });
  if (!booking) notFound();
  if (booking.status === "PENDING") redirect({ href: `/reservation/${reference}/paiement`, locale });

  const [t, c, p] = await Promise.all([
    getTranslations({ locale, namespace: "booking" }),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "payment" }),
  ]);

  return (
    <div className="container-x py-12 md:py-20">
      <Steps current={4} locale={locale} />
      <div className="mt-14 grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="eyebrow">{t("confirmationRef")}</p>
          <p className="mt-3 font-serif text-3xl tracking-[0.06em] text-earth-deep md:text-4xl">{booking.reference}</p>
          <h1 className="display-lg mt-10">{t("confirmationTitle")}</h1>
          <p className="lead mt-6 max-w-xl">{t("confirmationLead")}</p>

          <dl className="mt-12 grid gap-6 border-y border-rule py-6 sm:grid-cols-2">
            <div>
              <dt className="caption">{t("departure")}</dt>
              <dd className="mt-1">
                {formatDate(booking.startDate, locale)} — {formatDate(addDays(booking.startDate, booking.tour.durationDays - 1), locale)}
              </dd>
            </div>
            <div>
              <dt className="caption">{t("travelers")}</dt>
              <dd className="mt-1">{c("travelers", { count: booking.travelers })}</dd>
            </div>
            <div>
              <dt className="caption">{t("amountDue")}</dt>
              <dd className="mt-1">
                {formatEur(booking.totalEur, locale)}{" "}
                <span className="text-xs text-muted">({c("indicative", { amount: formatCny(booking.totalEur, locale) })})</span>
              </dd>
            </div>
            {booking.payment?.method ? (
              <div>
                <dt className="caption">{t("paymentTitle")}</dt>
                <dd className="mt-1">{p(booking.payment.method as "WECHAT")}</dd>
              </div>
            ) : null}
          </dl>

          <h2 className="eyebrow mt-14">{t("nextSteps")}</h2>
          <ol className="mt-6 space-y-5">
            {[t("nextStep1"), t("nextStep2"), t("nextStep3")].map((s, i) => (
              <li key={i} className="grid grid-cols-[2.5rem_1fr] gap-2">
                <span className="index-num">{pad2(i + 1)}</span>
                <span>{s}</span>
              </li>
            ))}
          </ol>

          <div className="mt-12 flex flex-wrap gap-4">
            <Link href="/compte" className="btn btn-primary">
              {t("viewBookings")}
            </Link>
            <Link href="/" className="btn btn-outline">
              {t("backHome")}
            </Link>
          </div>
        </div>
        <aside className="lg:col-span-4 lg:col-start-9">
          <Photo src={booking.tour.heroImage} locale={locale} ratio="3/4" sizes="(min-width: 1024px) 30vw, 100vw" />
          <p className="mt-6 font-serif text-2xl">{tr(booking.tour, "title", locale)}</p>
        </aside>
      </div>
    </div>
  );
}
