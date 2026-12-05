import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Plus } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FAQ } from "@/lib/content/faq";
import { pad2 } from "@/lib/format";
import { pick } from "@/lib/localized";
import { buildMetadata, jsonLdString } from "@/lib/site";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "faq" });
  return buildMetadata({ locale, path: "/faq", title: t("metaTitle"), description: t("metaDescription") });
}

export default async function FaqPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "faq" });
  const items = pick(FAQ, locale);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a.join(" ") } })),
  };

  return (
    <div className="container-x grid gap-14 pb-10 pt-16 md:pt-24 lg:grid-cols-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      <div className="lg:col-span-4">
        <div className="lg:sticky lg:top-28">
          <SectionHeading as="h1" size="lg" eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")} />
          <p className="mt-8 border-l-2 border-sea pl-4 text-sm text-muted">{t("verified")}</p>
          <p className="mt-10 text-sm">
            {t("more")}{" "}
            <Link href="/contact" className="link-line">
              {t("contact")}
            </Link>
          </p>
        </div>
      </div>
      <div className="lg:col-span-7 lg:col-start-6">
        <ol className="border-t border-rule">
          {items.map((item, i) => (
            <li key={item.q} className="border-b border-rule">
              <details className="group" open={i === 0}>
                <summary className="grid cursor-pointer list-none grid-cols-[3rem_1fr_auto] items-baseline gap-4 py-6 [&::-webkit-details-marker]:hidden">
                  <span className="index-num">{pad2(i + 1)}</span>
                  <span className="font-serif text-2xl leading-tight md:text-3xl">{item.q}</span>
                  <Plus size={18} strokeWidth={1.25} aria-hidden className="self-center text-muted transition-transform duration-300 group-open:rotate-45" />
                </summary>
                <div className="space-y-4 pb-8 pl-[4rem] pr-8 leading-relaxed text-muted">
                  {item.a.map((p, j) => (
                    <p key={j}>{p}</p>
                  ))}
                </div>
              </details>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
