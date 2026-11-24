import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin";
import { RoleSelect } from "@/components/admin/RoleSelect";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Utilisateurs" };

export default async function AdminUsersPage() {
  const session = await requireAdminPage();
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    include: { _count: { select: { bookings: true, customRequests: true } } },
  });

  return (
    <div className="space-y-10">
      <header>
        <p className="eyebrow">Comptes</p>
        <h1 className="display-md mt-3">Utilisateurs</h1>
        <p className="mt-2 text-sm text-muted">Le retrait du rôle administrateur est immédiat ; une promotion prend effet à la prochaine connexion de l’utilisateur.</p>
      </header>
      <div className="overflow-x-auto border border-rule bg-surface">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="caption text-left">
            <tr className="border-b border-rule">
              <th className="px-4 py-3 font-normal">Nom</th>
              <th className="px-4 py-3 font-normal">Email</th>
              <th className="px-4 py-3 font-normal">WeChat</th>
              <th className="px-4 py-3 font-normal">Langue</th>
              <th className="px-4 py-3 text-right font-normal">Réservations</th>
              <th className="px-4 py-3 font-normal">Inscrit le</th>
              <th className="px-4 py-3 font-normal">Rôle</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3">{u.name}</td>
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3 text-muted">{u.wechatId ?? "—"}</td>
                <td className="px-4 py-3 uppercase">{u.preferredLocale}</td>
                <td className="px-4 py-3 text-right">{u._count.bookings}</td>
                <td className="px-4 py-3">{formatDate(u.createdAt, "fr", "short")}</td>
                <td className="px-4 py-3">
                  <RoleSelect id={u.id} role={u.role} name={u.name} disabled={u.id === session.user.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
