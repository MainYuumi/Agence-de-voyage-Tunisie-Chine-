import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin";
import { ReplyForm } from "@/components/admin/ReplyForm";
import { StatusTabs } from "@/components/admin/StatusTabs";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Messages" };

export default async function AdminMessagesPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdminPage();
  const { status: raw } = await searchParams;
  const status = raw === "NEW" || raw === "HANDLED" ? raw : undefined;
  const [rows, all, fresh] = await Promise.all([
    prisma.contactMessage.findMany({ where: status ? { status } : {}, orderBy: { createdAt: "desc" } }),
    prisma.contactMessage.count(),
    prisma.contactMessage.count({ where: { status: "NEW" } }),
  ]);

  return (
    <div className="space-y-10">
      <header>
        <p className="eyebrow">Clients</p>
        <h1 className="display-md mt-3">Messages de contact</h1>
      </header>
      <StatusTabs base="/admin/messages" current={status} counts={{ all, NEW: fresh, HANDLED: all - fresh }} />
      {rows.length === 0 ? <p className="text-muted">Aucun message.</p> : null}
      <ul className="space-y-6">
        {rows.map((m) => (
          <li key={m.id} id={`m-${m.id}`} className="grid scroll-mt-24 gap-8 border border-rule bg-surface p-6 target:ring-2 target:ring-blue lg:grid-cols-2">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={m.status} label={m.status === "NEW" ? "Non traité" : "Traité"} />
                <span className="caption">
                  {formatDate(m.createdAt, "fr", "short")} · langue {m.locale.toUpperCase()}
                </span>
              </div>
              <p className="mt-3 font-serif text-2xl">{m.subject}</p>
              <p className="text-sm text-muted">
                {m.name} ·{" "}
                <a href={`mailto:${m.email}`} className="link-quiet">
                  {m.email}
                </a>
                {m.wechatId ? ` · WeChat ${m.wechatId}` : ""}
              </p>
              <p className="mt-5 whitespace-pre-line border-l border-rule pl-4 text-sm">{m.message}</p>
            </div>
            <ReplyForm id={m.id} kind="contact" status={m.status} reply={m.reply} />
          </li>
        ))}
      </ul>
    </div>
  );
}
