import { auth } from "@/auth";
import { ProfileForm } from "@/components/account/ProfileForm";
import { prisma } from "@/lib/prisma";
import { LOCALES, type Locale } from "@/lib/constants";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) return null;
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) return null;

  const preferredLocale: Locale = (LOCALES as readonly string[]).includes(user.preferredLocale)
    ? (user.preferredLocale as Locale)
    : "zh";

  return (
    <ProfileForm
      email={user.email}
      initial={{ name: user.name, phone: user.phone ?? undefined, wechatId: user.wechatId ?? undefined, preferredLocale }}
    />
  );
}
