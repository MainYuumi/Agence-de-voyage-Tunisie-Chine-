import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link, redirect } from "@/i18n/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { confirmEmail } from "@/lib/email-verification";
import { buildMetadata } from "@/lib/site";
import { safeCallbackUrl } from "@/lib/validators";

// Personal page: depends on the visitor's session, so never built ahead or cached.
export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string; callbackUrl?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "auth" });
  return buildMetadata({ locale, path: "/verifier-email", title: t("verifyTitle"), description: t("verifyLead"), noIndex: true });
}

/** Target of the sign-up email: confirms the address, then on to the sign-in page. */
export default async function VerifyEmailPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { token, callbackUrl } = await searchParams;
  const confirmed = typeof token === "string" ? await confirmEmail(token) : null;
  if (confirmed) {
    const next = typeof callbackUrl === "string" ? safeCallbackUrl(callbackUrl, "") : "";
    redirect({ href: `/connexion?verified=1${next ? `&callbackUrl=${encodeURIComponent(next)}` : ""}`, locale });
  }

  const t = await getTranslations({ locale, namespace: "auth" });
  return (
    <AuthShell title={t("verifyTitle")} lead={t("verifyLead")}>
      <div className="space-y-6">
        <p role="alert" className="border-l-2 border-danger bg-white px-4 py-3 text-sm text-danger">
          {t("verifyInvalid")}
        </p>
        <Link href="/connexion" className="btn btn-primary h-12 w-full">
          {t("signInLink")}
        </Link>
      </div>
    </AuthShell>
  );
}
