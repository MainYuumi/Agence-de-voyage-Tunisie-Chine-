import { getTranslations } from "next-intl/server";
import { formatCny, formatDate, formatEur } from "@/lib/format";

type Line = { code: string; quantity: number; unitEur: number; totalEur: number };

/** Itemised summary: dates, travellers, base price, options and total (EUR + indicative CNY). */
export async function BookingSummary({
  locale,
  tourTitle,
  startDate,
  endDate,
  travelers,
  priceEur,
  baseEur,
  lines,
  totalEur,
}: {
  locale: string;
  tourTitle: string;
  startDate: Date;
  endDate: Date;
  travelers: number;
  priceEur: number;
  baseEur: number;
  lines: Line[];
  totalEur: number;
}) {
  const [t, o, c] = await Promise.all([
    getTranslations({ locale, namespace: "booking" }),
    getTranslations({ locale, namespace: "options" }),
    getTranslations({ locale, namespace: "common" }),
  ]);
  const eur = (n: number) => formatEur(n, locale);

  return (
    <div>
      <p className="font-serif text-3xl leading-tight md:text-4xl">{tourTitle}</p>
      <dl className="mt-8 grid grid-cols-3 gap-6 border-y border-rule py-6">
        <div>
          <dt className="caption">{t("departure")}</dt>
          <dd className="mt-1">{formatDate(startDate, locale)}</dd>
        </div>
        <div>
          <dt className="caption">{t("return")}</dt>
          <dd className="mt-1">{formatDate(endDate, locale)}</dd>
        </div>
        <div>
          <dt className="caption">{t("travelers")}</dt>
          <dd className="mt-1">{c("travelers", { count: travelers })}</dd>
        </div>
      </dl>

      <table className="mt-8 w-full text-sm">
        <caption className="sr-only">{t("summaryTitle")}</caption>
        <thead>
          <tr className="caption text-left">
            <th scope="col" className="pb-3 font-normal">
              {t("line")}
            </th>
            <th scope="col" className="pb-3 text-right font-normal">
              {t("qty")}
            </th>
            <th scope="col" className="pb-3 text-right font-normal">
              {t("amount")}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-rule border-y border-rule">
          <tr>
            <td className="py-3">
              {o("base")} <span className="text-muted">· {eur(priceEur)}</span>
            </td>
            <td className="py-3 text-right">{travelers}</td>
            <td className="py-3 text-right">{eur(baseEur)}</td>
          </tr>
          {lines.map((l) => (
            <tr key={l.code}>
              <td className="py-3">
                {o(l.code as "MANDARIN_GUIDE")} <span className="text-muted">· {eur(l.unitEur)}</span>
              </td>
              <td className="py-3 text-right">{l.quantity}</td>
              <td className="py-3 text-right">{eur(l.totalEur)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" className="caption pt-5 text-left font-normal">
              {t("amountDue")}
            </th>
            <td colSpan={2} className="pt-5 text-right">
              <span className="block font-serif text-4xl leading-none">{eur(totalEur)}</span>
              <span className="mt-1 block text-xs text-muted">{c("indicative", { amount: formatCny(totalEur, locale) })}</span>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
