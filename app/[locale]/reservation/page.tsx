import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { Link, redirect } from "@/i18n/navigation";
import { Steps } from "@/components/booking/Steps";
import { BookingSummary } from "@/components/booking/BookingSummary";
import { ConfirmBookingForm } from "@/components/booking/ConfirmBookingForm";
import { Photo } from "@/components/ui/Photo";
import { resolveBooking } from "@/lib/booking";
import { onlineBooking } from "@/lib/payments";
import { tr } from "@/lib/localized";
import { buildMetadata, localePath } from "@/lib/site";
import { bookingRequestSchema } from "@/lib/validators";

// Personal page: depends on the visitor's session, so never built ahead or cached.
export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "booking" });
  return buildMetadata({ locale, path: "/reservation", title: t("metaTitle"), description: t("metaTitle"), noIndex: true });
}

export default async function ReservationPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const raw = await searchParams;
  const flat = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));

  // Online booking closed (no payment keys): the same choices go to the quote request.
  if (!onlineBooking()) {
    const { tour, date, travelers, guide, singles, transfer, cuisine } = flat as Record<string, string | undefined>;
    const qs = new URLSearchParams(Object.entries({ tour, date, travelers, guide, singles, transfer, cuisine }).filter(([, v]) => v) as [string, string][]).toString();
    redirect({ href: `/sur-mesure${qs ? `?${qs}` : ""}`, locale });
  }

  // The middleware already requires a session; this is a second guard.
  const session = await auth();
  if (!session?.user) {
    const qs = new URLSearchParams(flat as Record<string, string>).toString();
    redirect({ href: `/connexion?callbackUrl=${encodeURIComponent(`${localePath(locale, "/reservation")}?${qs}`)}`, locale });
  }

  const t = await getTranslations({ locale, namespace: "booking" });
  const parsed = bookingRequestSchema.safeParse(flat);
  const resolved = parsed.success ? await resolveBooking(parsed.data) : null;

  if (!resolved) {
    return (
      <div className="container-x py-24">
        <p className="eyebrow">{t("eyebrow")}</p>
        <h1 className="display-md mt-5 max-w-2xl">{t("invalid")}</h1>
        <Link href={parsed.success ? `/circuits/${parsed.data.tour}` : "/circuits"} className="btn btn-outline mt-10">
          {t("edit")}
        </Link>
      </div>
    );
  }

  const { tour, price, request } = resolved;

  return (
    <div className="container-x py-12 md:py-20">
      <Steps current={2} locale={locale} />
      <div className="mt-14 grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="eyebrow">{t("eyebrow")}</p>
          <h1 className="display-lg mt-5">{t("summaryTitle")}</h1>
          <div className="mt-12">
            <BookingSummary
              locale={locale}
              tourTitle={tr(tour, "title", locale)}
              startDate={resolved.startDate}
              endDate={resolved.endDate}
              travelers={request.travelers}
              priceEur={tour.priceEur}
              baseEur={price.baseEur}
              lines={price.lines}
              totalEur={price.totalEur}
            />
          </div>
          <Link href={`/circuits/${tour.slug}`} className="link-line mt-8 inline-block text-sm">
            {t("edit")}
          </Link>
        </div>
        <div className="lg:col-span-4 lg:col-start-9">
          <Photo src={tour.heroImage} locale={locale} ratio="4/3" sizes="(min-width: 1024px) 30vw, 100vw" showCredit={false} />
          <div className="mt-8">
            <ConfirmBookingForm request={request} />
          </div>
        </div>
      </div>
    </div>
  );
}
