import { turnstileKeys } from "@/lib/env";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { BespokeForm } from "@/components/forms/BespokeForm";
import { FakeQr } from "@/components/ui/FakeQr";
import { Photo } from "@/components/ui/Photo";
import { prisma } from "@/lib/prisma";
import { addDays, toDateInput, todayUtc } from "@/lib/format";
import { PHOTOS } from "@/lib/images";
import { tr } from "@/lib/localized";
import { buildMetadata } from "@/lib/site";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ experience?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "bespoke" });
  return buildMetadata({ locale, path: "/sur-mesure", title: t("metaTitle"), description: t("metaDescription"), image: PHOTOS.sousseMedina.src });
}

export default async function BespokePage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { experience } = await searchParams;
  const [t, home, session] = await Promise.all([
    getTranslations({ locale, namespace: "bespoke" }),
    getTranslations({ locale, namespace: "home" }),
    auth(),
  ]);

  const exp =
    typeof experience === "string" && experience.length < 80
      ? await prisma.experience.findFirst({ where: { slug: experience, published: true } })
      : null;
  const user = session?.user ? await prisma.user.findUnique({ where: { id: session.user.id } }) : null;

  return (
    <div className="container-x grid gap-14 py-16 md:py-24 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <p className="eyebrow">{t("eyebrow")}</p>
        <h1 className="display-lg mt-5">{t("title")}</h1>
        <p className="lead mt-6">{t("lead")}</p>
        <div className="mt-12 hidden lg:block">
          <Photo src="sousseMedina" locale={locale} ratio="3/4" sizes="30vw" />
        </div>
        <div className="mt-10 flex items-center gap-4 border-t border-rule pt-6">
          <FakeQr seed="bespoke-wechat" label={home("contactWechat")} size={72} />
          <p className="text-sm text-muted">{home("contactWechat")}</p>
        </div>
      </div>
      <div className="lg:col-span-7 lg:col-start-6">
        <BespokeForm
          turnstileSiteKey={turnstileKeys().siteKey}
          minDate={toDateInput(addDays(todayUtc(), 14))}
          signedIn={Boolean(session?.user)}
          defaults={{
            name: user?.name ?? "",
            email: user?.email ?? "",
            phone: user?.phone ?? "",
            wechatId: user?.wechatId ?? "",
            guideLanguage: locale === "fr" ? "fr" : "zh",
            message: exp ? `${tr(exp, "title", locale)} · ${tr(exp, "place", locale)}` : "",
          }}
        />
      </div>
    </div>
  );
}
