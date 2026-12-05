import { turnstileKeys } from "@/lib/env";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { ContactForm } from "@/components/forms/ContactForm";
import { RouteMap } from "@/components/map/RouteMap";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { prisma } from "@/lib/prisma";
import { COMPANY } from "@/lib/company";
import { buildMetadata } from "@/lib/site";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contact" });
  return buildMetadata({ locale, path: "/contact", title: t("metaTitle"), description: t("metaDescription") });
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  const [t, session] = await Promise.all([
    getTranslations({ locale, namespace: "contact" }),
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
                {COMPANY.address}
                <br />
                <span className="text-muted">{t("hours")}</span>
              </dd>
            </div>
            <div>
              <dt className="eyebrow">{t("emailTitle")}</dt>
              <dd className="mt-3">
                {COMPANY.email ? (
                  <a href={`mailto:${COMPANY.email}`} className="link-line">
                    {COMPANY.email}
                  </a>
                ) : null}
                {COMPANY.phone ? (
                  <>
                    <br />
                    <a href={`tel:${COMPANY.phone.replace(/\s/g, "")}`} className="link-quiet">
                      {COMPANY.phone}
                    </a>
                  </>
                ) : null}
              </dd>
            </div>
            {COMPANY.wechat ? (
              <div>
                <dt className="eyebrow">{t("wechatTitle")}</dt>
                <dd className="mt-3">
                  {t("wechatBody")}
                  <br />
                  <span className="text-muted">ID · {COMPANY.wechat}</span>
                </dd>
              </div>
            ) : null}
          </dl>
        </div>

        <div className="lg:col-span-6 lg:col-start-7 lg:pt-6">
          <ContactForm turnstileSiteKey={turnstileKeys().siteKey} defaults={{ name: user?.name ?? "", email: user?.email ?? "", wechatId: user?.wechatId ?? "" }} />
        </div>
      </div>

      {COMPANY.office ? (
        <div className="container-x mt-16">
          <RouteMap
            label={t("mapLabel")}
            stops={[{ lat: COMPANY.office.lat, lng: COMPANY.office.lng, label: COMPANY.name ?? "Jasmin Secret" }]}
            showRoute={false}
            zoom={14}
            className="h-[360px] md:h-[440px]"
          />
        </div>
      ) : null}
    </>
  );
}
