import { getTranslations } from "next-intl/server";
import { COMPANY } from "@/lib/company";
import { buildLegal, type LegalDoc } from "@/lib/content/legal";
import { formatDate, pad2 } from "@/lib/format";
import { pick } from "@/lib/localized";

export async function LegalPage({ doc, locale }: { doc: "notice" | "terms" | "privacy"; locale: string }) {
  const t = await getTranslations({ locale, namespace: "legal" });
  const content: LegalDoc = pick(buildLegal(COMPANY)[doc], locale);
  const title = t(doc === "notice" ? "noticeTitle" : doc === "terms" ? "termsTitle" : "privacyTitle");

  return (
    <div className="container-x grid gap-12 pb-10 pt-16 md:pt-24 lg:grid-cols-12">
      <header className="lg:col-span-4">
        <h1 className="display-lg">{title}</h1>
        <p className="caption mt-6">{t("updated", { date: formatDate(content.updated, locale) })}</p>
      </header>
      <div className="lg:col-span-7 lg:col-start-6">
        {content.sections.map((s, i) => (
          <section key={s.h} className="border-t border-rule py-8">
            <h2 className="flex items-baseline gap-4 font-serif text-2xl">
              <span className="index-num">{pad2(i + 1)}</span>
              {s.h}
            </h2>
            <div className="mt-4 space-y-4 pl-10 leading-relaxed text-muted">
              {s.p.map((p, j) => (
                <p key={j}>{p}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
