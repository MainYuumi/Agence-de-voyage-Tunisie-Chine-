import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { redirect } from "@/i18n/navigation";
import { AccountNav } from "@/components/account/AccountNav";
import { signOutAction } from "@/lib/actions/auth";

// Personal page: depends on the visitor's session, so never built ahead or cached.
export const dynamic = "force-dynamic";

type Props = { children: ReactNode; params: Promise<{ locale: string }> };

export default async function AccountLayout({ children, params }: Props) {
  const { locale } = await params;
  const session = await auth();
  if (!session?.user) return redirect({ href: "/connexion?callbackUrl=/compte", locale });

  const [t, nav] = await Promise.all([
    getTranslations({ locale, namespace: "account" }),
    getTranslations({ locale, namespace: "nav" }),
  ]);
  const signOut = signOutAction.bind(null, locale);

  return (
    <div className="container-x py-12 md:py-20">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">{t("eyebrow")}</p>
          <h1 className="display-lg mt-5">{t("hello", { name: session.user.name ?? "" })}</h1>
        </div>
        <form action={signOut}>
          <button type="submit" className="btn btn-outline btn-sm">
            {nav("signOut")}
          </button>
        </form>
      </div>
      <div className="mt-12">
        <AccountNav
          label={t("eyebrow")}
          items={[
            { href: "/compte", label: t("bookings") },
            { href: "/compte/demandes", label: t("requests") },
            { href: "/compte/favoris", label: t("wishlist") },
            { href: "/compte/profil", label: t("profile") },
          ]}
        />
      </div>
      <div className="mt-12">{children}</div>
    </div>
  );
}
