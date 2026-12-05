import { getLocale, getTranslations } from "next-intl/server";
import { aiEnabled } from "@/lib/ai/config";
import { HeaderClient } from "./HeaderClient";

export async function Header() {
  const [t, locale] = await Promise.all([getTranslations("nav"), getLocale()]);

  const links = [
    { href: "/circuits", label: t("tours") },
    { href: "/experiences", label: t("experiences") },
    { href: "/sur-mesure", label: t("bespoke") },
    ...(aiEnabled() ? [{ href: "/composer", label: t("composer") }] : []),
    { href: "/journal", label: t("journal") },
    { href: "/a-propos", label: t("about") },
    { href: "/contact", label: t("contact") },
  ];

  return (
    <HeaderClient
      locale={locale}
      links={links}
      labels={{
        account: t("account"),
        signIn: t("signIn"),
        admin: t("admin"),
        menu: t("menu"),
        close: t("close"),
        language: t("language"),
        primary: t("primary"),
      }}
    />
  );
}
