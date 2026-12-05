import { turnstileKeys } from "@/lib/env";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AuthShell } from "@/components/auth/AuthShell";
import { ForgotPasswordForm } from "@/components/auth/AuthForm";
import { buildMetadata } from "@/lib/site";

// Personal page: depends on the visitor's session, so never built ahead or cached.
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "auth" });
  return buildMetadata({ locale, path: "/mot-de-passe-oublie", title: t("forgotTitle"), description: t("forgotLead"), noIndex: true });
}

/** Explains how a reset works, then sends the link (see lib/mail.ts). */
export default async function ForgotPasswordPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "auth" });
  return (
    <AuthShell title={t("forgotTitle")} lead={t("forgotLead")}>
      <ForgotPasswordForm turnstileSiteKey={turnstileKeys().siteKey} />
    </AuthShell>
  );
}
