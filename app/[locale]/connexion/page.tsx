import { turnstileKeys } from "@/lib/env";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { redirect } from "@/i18n/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { SignInForm } from "@/components/auth/AuthForm";
import { buildMetadata } from "@/lib/site";
import { safeCallbackUrl } from "@/lib/validators";

// Personal page: depends on the visitor's session, so never built ahead or cached.
export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ callbackUrl?: string; reset?: string; verified?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "auth" });
  return buildMetadata({ locale, path: "/connexion", title: t("signInTitle"), description: t("signInLead"), noIndex: true });
}

export default async function SignInPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { callbackUrl, reset, verified } = await searchParams;
  const session = await auth();
  if (session?.user) redirect({ href: "/compte", locale });

  const t = await getTranslations({ locale, namespace: "auth" });
  const safe = callbackUrl ? safeCallbackUrl(callbackUrl, "") || undefined : undefined;

  return (
    <AuthShell title={t("signInTitle")} lead={t("signInLead")}>
      <SignInForm
        callbackUrl={safe}
        notice={reset === "1" ? t("resetDone") : verified === "1" ? t("emailVerified") : undefined}
        turnstileSiteKey={turnstileKeys().siteKey}
      />
    </AuthShell>
  );
}
