import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AuthShell } from "@/components/auth/AuthShell";
import { ResetPasswordForm } from "@/components/auth/AuthForm";
import { buildMetadata } from "@/lib/site";

// Personal page: depends on the visitor's session, so never built ahead or cached.
export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "auth" });
  return buildMetadata({ locale, path: "/mot-de-passe-oublie/nouveau", title: t("resetTitle"), description: t("resetLead"), noIndex: true });
}

/** Target of the emailed link. The token is checked when the form is sent (lib/password-reset.ts). */
export default async function ResetPasswordPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { token } = await searchParams;
  const t = await getTranslations({ locale, namespace: "auth" });
  return (
    <AuthShell title={t("resetTitle")} lead={t("resetLead")}>
      <ResetPasswordForm token={typeof token === "string" ? token : ""} />
    </AuthShell>
  );
}
