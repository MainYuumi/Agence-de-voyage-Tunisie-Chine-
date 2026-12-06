import type { ReactNode } from "react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { redirect } from "@/i18n/navigation";
import { AccountNav } from "@/components/account/AccountNav";
import { JasmineSpray } from "@/components/sbs/JasminePhotos";
import { signOutAction } from "@/lib/actions/auth";
import { ACCOUNT_BANNER } from "@/lib/composer-postcards";
import { creditLine } from "@/lib/images";
import { pick } from "@/lib/localized";
import { firstName } from "@/lib/person-name";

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
    <div className="container-x py-10 md:py-16">
      {/* Banner: an arch of Sidi Bou Saïd, full width, with a sprig of jasmine and the photo credit */}
      <div className="relative">
        <div className="border border-blue-deep p-2" style={{ borderRadius: "50% 50% 0 0 / 100% 100% 0 0" }}>
          <div className="relative h-52 overflow-hidden bg-rule/40 sm:h-64 md:h-72 lg:h-80" style={{ borderRadius: "50% 50% 0 0 / 100% 100% 0 0" }}>
            <Image src={ACCOUNT_BANNER.src} alt={pick(ACCOUNT_BANNER.alt, locale)} fill priority sizes="(min-width: 1312px) 1312px, 100vw" className="object-cover" />
          </div>
        </div>
        <JasmineSpray variant="a" className="absolute -bottom-8 -left-3 z-10 w-24 sm:-left-4 sm:w-36" />
        <JasmineSpray variant="b" flip className="absolute -bottom-8 -right-3 z-10 w-24 sm:-right-4 sm:w-36" />
      </div>
      <p className="mt-2 text-right text-xs text-muted">{creditLine(ACCOUNT_BANNER.credit)}</p>

      <div className="mx-auto -mt-2 max-w-3xl text-center">
        <p className="eyebrow justify-center">{t("eyebrow")}</p>
        <h1 className="display-lg mt-4">{t("hello", { name: firstName(session.user.name) })}</h1>
        <form action={signOut} className="mt-5">
          <button type="submit" className="btn btn-outline btn-sm">
            {nav("signOut")}
          </button>
        </form>
      </div>

      <div className="mt-10">
        <AccountNav
          label={t("navLabel")}
          items={[
            { href: "/compte", label: t("bookings") },
            { href: "/compte/demandes", label: t("requests") },
            { href: "/compte/favoris", label: t("wishlist") },
            { href: "/compte/profil", label: t("profile") },
          ]}
        />
      </div>
      <div className="mt-10">{children}</div>
    </div>
  );
}
