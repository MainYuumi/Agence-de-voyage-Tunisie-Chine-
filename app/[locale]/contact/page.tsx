import { turnstileKeys } from "@/lib/env";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { ContactForm } from "@/components/forms/ContactForm";
import { RouteMap } from "@/components/map/RouteMap";
import { FakeQr } from "@/components/ui/FakeQr";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { prisma } from "@/lib/prisma";
import { CONTACT, buildMetadata } from "@/lib/site";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contact" });
  return buildMetadata({ locale, path: "/contact", title: t("metaTitle"), description: t("metaDescription") });
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  const [t, f, session] = await Promise.all([
    getTranslations({ locale, namespace: "contact" }),
    getTranslations({ locale, namespace: "footer" }),
    auth(),
  ]);
  const user = session?.user ? await prisma.user.findUnique({ where: { id: session.user.id } }) : null;

  return (
    <>
      <div className="container-x grid gap-14 pb-10 pt-16 md:pt-24 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeading as="h1" size="xl" eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")} />

          <dl className="mt-14 space-y-8 border-t border-rule pt-8 text-sm">
            <div>
              <dt className="eyebrow">{t("officeTitle")}</dt>
              <dd className="mt-3 leading-relaxed">
                {f("address")}
                <br />
                <span className="text-muted">{t("hours")}</span>
              </dd>
            </div>
            <div>
              <dt className="eyebrow">{t("emailTitle")}</dt>
              <dd className="mt-3">
                <a href={`mailto:${CONTACT.email}`} className="link-line">
                  {CONTACT.email}
                </a>
                <br />
                <a href={`tel:${CONTACT.phone.replace(/\s/g, "")}`} className="link-quiet">
                  {CONTACT.phone}
                </a>
              </dd>
            </div>
            <div>
              <dt className="eyebrow">{t("wechatTitle")}</dt>
              <dd className="mt-4 flex items-center gap-6">
                <FakeQr seed="contact-wechat" label={`${t("wechatTitle")} ${CONTACT.wechatId} — ${t("wechatDemo")}`} size={132} />
                <span>
                  {t("wechatBody")}
                  <br />
                  <span className="text-muted">ID · {CONTACT.wechatId}</span>
                  <br />
                  <span className="text-xs text-muted">{t("wechatDemo")}</span>
                </span>
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-6 lg:col-start-7 lg:pt-6">
          <ContactForm turnstileSiteKey={turnstileKeys().siteKey} defaults={{ name: user?.name ?? "", email: user?.email ?? "", wechatId: user?.wechatId ?? "" }} />
        </div>
      </div>

      <div className="container-x mt-16">
        <RouteMap
          label={t("mapLabel")}
          stops={[{ lat: CONTACT.office.lat, lng: CONTACT.office.lng, label: "Jasmin Secret · Monastir" }]}
          showRoute={false}
          zoom={14}
          className="h-[360px] md:h-[440px]"
        />
      </div>
    </>
  );
}
