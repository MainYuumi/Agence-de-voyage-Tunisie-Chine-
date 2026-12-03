import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin";
import { ReplyForm } from "@/components/admin/ReplyForm";
import { StatusTabs } from "@/components/admin/StatusTabs";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Demandes sur-mesure" };

const INTEREST_FR: Record<string, string> = {
  desert: "Désert",
  architecture: "Architecture",
  history: "Histoire",
  crafts: "Artisanat",
  gastronomy: "Gastronomie",
  photography: "Photo",
  wellbeing: "Repos",
  family: "Famille",
};
const BUDGET_FR: Record<string, string> = { b1: "< 3 000 €", b2: "3 000 – 5 000 €", b3: "5 000 – 8 000 €", b4: "> 8 000 €" };
const GUIDE_FR: Record<string, string> = { zh: "Mandarin", fr: "Français", both: "Les deux" };

export default async function AdminRequestsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdminPage();
  const { status: raw } = await searchParams;
  const status = raw === "NEW" || raw === "HANDLED" ? raw : undefined;
  const [rows, all, fresh] = await Promise.all([
    prisma.customRequest.findMany({ where: status ? { status } : {}, orderBy: { createdAt: "desc" } }),
    prisma.customRequest.count(),
    prisma.customRequest.count({ where: { status: "NEW" } }),
  ]);

  return (
    <div className="space-y-10">
      <header>
        <p className="eyebrow">Clients</p>
        <h1 className="display-md mt-3">Demandes sur-mesure</h1>
      </header>
      <StatusTabs base="/admin/demandes" current={status} counts={{ all, NEW: fresh, HANDLED: all - fresh }} />
      {rows.length === 0 ? <p className="text-muted">Aucune demande.</p> : null}
      <ul className="space-y-6">
        {rows.map((r) => (
          <li key={r.id} id={`r-${r.id}`} className="grid scroll-mt-24 gap-8 border border-rule bg-surface p-6 target:ring-2 target:ring-blue lg:grid-cols-2">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={r.status} label={r.status === "NEW" ? "Non traitée" : "Traitée"} />
                <span className="caption">
                  {formatDate(r.createdAt, "fr", "short")} · langue {r.locale.toUpperCase()}
                </span>
              </div>
              <p className="mt-3 font-serif text-2xl">{r.name}</p>
              <p className="text-sm text-muted">
                <a href={`mailto:${r.email}`} className="link-quiet">
                  {r.email}
                </a>
                {r.phone ? ` · ${r.phone}` : ""}
                {r.wechatId ? ` · WeChat ${r.wechatId}` : ""}
              </p>
              <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="caption">Dates</dt>
                  <dd>
                    {r.startDate && r.endDate ? `${formatDate(r.startDate, "fr", "short")} → ${formatDate(r.endDate, "fr", "short")}` : "Flexibles"}
                  </dd>
                </div>
                <div>
                  <dt className="caption">Voyageurs</dt>
                  <dd>
                    {r.adults} adulte(s), {r.children} enfant(s)
                  </dd>
                </div>
                <div>
                  <dt className="caption">Budget / pers.</dt>
                  <dd>{BUDGET_FR[r.budget] ?? r.budget}</dd>
                </div>
                <div>
                  <dt className="caption">Guide</dt>
                  <dd>{GUIDE_FR[r.guideLanguage] ?? r.guideLanguage}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="caption">Centres d’intérêt</dt>
                  <dd>
                    {r.interests
                      .split(",")
                      .filter(Boolean)
                      .map((i) => INTEREST_FR[i] ?? i)
                      .join(" · ")}
                  </dd>
                </div>
              </dl>
              {r.message ? <p className="mt-5 border-l border-rule pl-4 text-sm">{r.message}</p> : null}
            </div>
            <ReplyForm id={r.id} kind="custom" status={r.status} reply={r.reply} />
          </li>
        ))}
      </ul>
    </div>
  );
}
