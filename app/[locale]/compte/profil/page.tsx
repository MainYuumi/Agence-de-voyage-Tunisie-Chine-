import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { JasmineAvatar } from "@/components/account/JasmineAvatar";
import { ProfileForm } from "@/components/account/ProfileForm";
import { prisma } from "@/lib/prisma";
import { LOCALES, type Locale } from "@/lib/constants";
import { formatPersonName, initials } from "@/lib/person-name";

type Props = { params: Promise<{ locale: string }> };

export default async function ProfilePage({ params }: Props) {
  const { locale } = await params;
  const session = await auth();
  if (!session?.user) return null;
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) return null;
  const t = await getTranslations({ locale, namespace: "account" });

  const preferredLocale: Locale = (LOCALES as readonly string[]).includes(user.preferredLocale) ? (user.preferredLocale as Locale) : "zh";
  // Completion: name, email (always known), phone and WeChat, a quarter each.
  const percent = Math.round(([user.name, user.email, user.phone, user.wechatId].filter((v) => v && String(v).trim()).length / 4) * 100);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="text-center">
        <JasmineAvatar initials={initials(user.name)} label={t("avatarLabel")} />
        <p className="mt-2 font-serif text-3xl">{formatPersonName(user.name)}</p>
        <div className="mx-auto mt-5 max-w-xs">
          <p className="text-sm text-ink">{t("profileComplete", { percent })}</p>
          <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label={t("profileComplete", { percent })} className="mt-2 h-2 overflow-hidden rounded-full bg-rule">
            <div className="h-full origin-left rounded-full bg-blue-deep transition-transform duration-700 motion-reduce:transition-none" style={{ transform: `scaleX(${percent / 100})` }} />
          </div>
          {percent < 100 ? <p className="mt-3 text-xs text-muted">{t("profileHint")}</p> : null}
        </div>
      </div>
      <div className="mt-12 border border-rule bg-surface p-6 md:p-10">
        <ProfileForm email={user.email} initial={{ name: user.name, phone: user.phone ?? undefined, wechatId: user.wechatId ?? undefined, preferredLocale }} />
      </div>
    </div>
  );
}
