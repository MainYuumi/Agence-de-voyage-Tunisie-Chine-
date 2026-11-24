import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { redirect } from "@/i18n/navigation";
import { Steps } from "@/components/booking/Steps";
import { BookingSummary } from "@/components/booking/BookingSummary";
import { PaymentPanel } from "@/components/booking/PaymentPanel";
import { prisma } from "@/lib/prisma";
import { addDays, formatEur } from "@/lib/format";
import { tr } from "@/lib/localized";
import { buildMetadata } from "@/lib/site";

type Props = { params: Promise<{ locale: string; reference: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, reference } = await params;
  const t = await getTranslations({ locale, namespace: "booking" });
  return buildMetadata({ locale, path: `/reservation/${reference}/paiement`, title: t("paymentTitle"), description: t("paymentLead"), noIndex: true });
}

export default async function PaymentPage({ params }: Props) {
  const { locale, reference } = await params;
  const session = await auth();
  if (!session?.user) return redirect({ href: "/connexion", locale });

  const booking = await prisma.booking.findFirst({
    where: { reference, userId: session.user.id },
    include: { tour: true, options: true },
  });
  if (!booking || booking.status === "CANCELLED") notFound();
  if (booking.status === "CONFIRMED") redirect({ href: `/reservation/${reference}/confirmation`, locale });

  const t = await getTranslations({ locale, namespace: "booking" });

  return (
    <div className="container-x py-12 md:py-20">
      <Steps current={3} locale={locale} />
      <div className="mt-14 grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="eyebrow">
            {t("reference")} · <span className="tracking-[0.1em] text-ink">{booking.reference}</span>
          </p>
          <h1 className="display-lg mt-5">{t("paymentTitle")}</h1>
          <p className="lead mt-6 max-w-xl">{t("paymentLead")}</p>
          <div className="mt-12">
            <PaymentPanel reference={booking.reference} amountLabel={formatEur(booking.totalEur, locale)} />
          </div>
        </div>
        <aside className="lg:col-span-4 lg:col-start-9">
          <BookingSummary
            locale={locale}
            tourTitle={tr(booking.tour, "title", locale)}
            startDate={booking.startDate}
            endDate={addDays(booking.startDate, booking.tour.durationDays - 1)}
            travelers={booking.travelers}
            priceEur={booking.tour.priceEur}
            baseEur={booking.baseEur}
            lines={booking.options}
            totalEur={booking.totalEur}
          />
        </aside>
      </div>
    </div>
  );
}
