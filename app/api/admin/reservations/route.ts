import { NextResponse, type NextRequest } from "next/server";
import { requireAdminAction } from "@/lib/admin";
import { audit } from "@/lib/audit";
import { findBookings, parseBookingFilters } from "@/lib/admin-bookings";

const csvCell = (v: unknown) => {
  const s = v == null ? "" : String(v);
  // Neutralise spreadsheet formulas and quote every cell.
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};

/** CSV export of bookings, with the same filters as the admin list. Admins only. */
export async function GET(req: NextRequest) {
  let session;
  try {
    session = await requireAdminAction();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const filters = parseBookingFilters(Object.fromEntries(req.nextUrl.searchParams));
  const rows = await findBookings(filters);
  // Personal data leaves the site: traced.
  await audit({ id: session.user.id, email: session.user.email }, "booking.export", null, { rows: rows.length, filters: JSON.parse(JSON.stringify(filters)) });

  const header = ["reference", "statut", "circuit", "client", "email", "depart", "voyageurs", "options", "total_eur", "total_tnd", "paiement", "statut_paiement", "ref_konnect", "paye_le", "cree_le"];
  const lines = rows.map((b) =>
    [
      b.reference,
      b.status,
      b.tour.titleFr,
      b.user.name,
      b.user.email,
      b.startDate.toISOString().slice(0, 10),
      b.travelers,
      b.options.map((o) => `${o.code}x${o.quantity}`).join(" "),
      b.totalEur,
      (b.totalTnd / 1000).toFixed(3),
      b.payment?.provider === "KONNECT" ? "KONNECT" : (b.payment?.method ?? ""),
      b.payment?.status ?? "",
      b.payment?.providerRef ?? "",
      b.payment?.paidAt?.toISOString() ?? "",
      b.createdAt.toISOString(),
    ]
      .map(csvCell)
      .join(","),
  );
  // BOM so Excel opens UTF-8 (Chinese names) correctly.
  const body = "﻿" + [header.map(csvCell).join(","), ...lines].join("\r\n");
  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="reservations-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
