import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { Link } from "@/i18n/navigation";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";

type Props = { params: Promise<{ locale: string }> };

export default async function RequestsPage({ params }: Props) {
  const { locale } = await params;
  const session = await auth();
  if (!session?.user) return null;

  const [t, s, i, b, g, bespoke, requests] = await Promise.all([
    getTranslations({ locale, namespace: "account" }),
    getTranslations({ locale, namespace: "status" }),
    getTranslations({ locale, namespace: "interests" }),
    getTranslations({ locale, namespace: "budgets" }),
    getTranslations({ locale, namespace: "guideLanguages" }),
    getTranslations({ locale, namespace: "bespoke" }),
    prisma.customRequest.findMany({ where: { userId: session.user.id }, orderBy: { createdAt: "desc" } }),
  ]);

  if (requests.length === 0) {
    return (
      <div className="max-w-xl">
        <p className="lead">{t("noRequests")}</p>
        <Link href="/sur-mesure" className="btn btn-primary mt-8">
          {bespoke("title")}
        </Link>
      </div>
    );
  }

  return (
    <ol className="space-y-6">
      {requests.map((r) => (
        <li key={r.id} className="grid gap-8 border border-rule bg-surface p-6 md:grid-cols-2 md:p-8 [&>*]:min-w-0">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={r.status} label={s(r.status as "NEW")} />
              <span className="caption">{t("requestSent", { date: formatDate(r.createdAt, locale) })}</span>
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="caption">{bespoke("stepDates")}</dt>
                <dd className="mt-1">
                  {r.startDate && r.endDate
                    ? `${formatDate(r.startDate, locale, "short")} — ${formatDate(r.endDate, locale, "short")}`
                    : bespoke("flexible")}
                </dd>
              </div>
              <div>
                <dt className="caption">{bespoke("stepTravelers")}</dt>
                <dd className="mt-1">
                  {r.adults} + {r.children}
                </dd>
              </div>
              <div>
                <dt className="caption">{bespoke("budgetLabel")}</dt>
                <dd className="mt-1">{b(r.budget as "b1")}</dd>
              </div>
              <div>
                <dt className="caption">{bespoke("guideLabel")}</dt>
                <dd className="mt-1">{g(r.guideLanguage as "zh")}</dd>
              </div>
              <div className="col-span-2">
                <dt className="caption">{bespoke("interestsLabel")}</dt>
                <dd className="mt-1">
                  {r.interests
                    .split(",")
                    .filter(Boolean)
                    .map((x) => i(x as "desert"))
                    .join(" · ")}
                </dd>
              </div>
            </dl>
            {r.message ? <p className="mt-6 border-l border-rule pl-4 text-sm text-muted">{r.message}</p> : null}
          </div>
          <div className={`self-start p-6 md:p-7 ${r.reply ? "border-l-4 border-blue-deep bg-blue-deep/[0.06]" : "border border-dashed border-rule"}`}>
            <p className="eyebrow">{r.reply ? t("replyFrom") : t("reply")}</p>
            {r.reply ? (
              <p className="mt-4 whitespace-pre-line font-serif text-xl leading-relaxed text-ink">{r.reply}</p>
            ) : (
              <p className="mt-4 text-muted">{t("awaitingReply")}</p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
