import { getTranslations } from "next-intl/server";
import { formatCny, formatEur } from "@/lib/format";

/** EUR price with an indicative CNY conversion underneath. */
export async function Price({
  amount,
  locale,
  from = true,
  perPerson = true,
  size = "md",
}: {
  amount: number;
  locale: string;
  from?: boolean;
  perPerson?: boolean;
  size?: "md" | "lg";
}) {
  const t = await getTranslations({ locale, namespace: "common" });
  return (
    <div>
      {from ? <p className="caption">{t("from")}</p> : null}
      <p className={`font-serif ${size === "lg" ? "text-4xl" : "text-2xl"} mt-1 leading-none`}>
        {formatEur(amount, locale)}
        {perPerson ? <span className="ml-2 font-sans text-xs text-muted">{t("perPerson")}</span> : null}
      </p>
      <p className="mt-1.5 text-xs text-muted">{t("indicative", { amount: formatCny(amount, locale) })}</p>
    </div>
  );
}
