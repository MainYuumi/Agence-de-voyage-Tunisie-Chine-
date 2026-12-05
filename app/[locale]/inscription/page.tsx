import { turnstileKeys } from "@/lib/env";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { redirect } from "@/i18n/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { SignUpForm } from "@/components/auth/AuthForm";
import { buildMetadata } from "@/lib/site";
import { safeCallbackUrl } from "@/lib/validators";

// Personal page: depends on the visitor's session, so never built ahead or cached.
export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ callbackUrl?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "auth" });
  return buildMetadata({ locale, path: "/inscription", title: t("signUpTitle"), description: t("signUpLead"), noIndex: true });
}

export default async function SignUpPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { callbackUrl } = await searchParams;
  const session = await auth();
  if (session?.user) redirect({ href: "/compte", locale });

  const t = await getTranslations({ locale, namespace: "auth" });
  const safe = callbackUrl ? safeCallbackUrl(callbackUrl, "") || undefined : undefined;

  return (
    <AuthShell title={t("signUpTitle")} lead={t("signUpLead")}>
      <SignUpForm callbackUrl={safe} turnstileSiteKey={turnstileKeys().siteKey} />
    </AuthShell>
  );
}
