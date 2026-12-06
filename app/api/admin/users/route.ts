import { NextResponse, type NextRequest } from "next/server";
import { requireAdminAction } from "@/lib/admin";
import { audit } from "@/lib/audit";
import { findClients, parseClientFilters } from "@/lib/admin-clients";

const csvCell = (v: unknown) => {
  const s = v == null ? "" : String(v);
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};

/** CSV export of clients, with the same filters as the admin list (all pages). Admins only. */
export async function GET(req: NextRequest) {
  let session;
  try {
    session = await requireAdminAction();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const filters = parseClientFilters(Object.fromEntries(req.nextUrl.searchParams));
  const { rows } = await findClients(filters, { all: true });
  // Personal data leaves the site: traced.
  await audit({ id: session.user.id, email: session.user.email }, "client.export", null, { rows: rows.length });

  const header = ["nom", "email", "telephone", "wechat", "langue", "reservations", "demandes", "inscrit_le"];
  const lines = rows.map((u) =>
    [u.name, u.email, u.phone ?? "", u.wechatId ?? "", u.preferredLocale, u._count.bookings, u._count.customRequests, u.createdAt.toISOString().slice(0, 10)].map(csvCell).join(","),
  );
  const body = "﻿" + [header.map(csvCell).join(","), ...lines].join("\r\n");
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="clients-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
