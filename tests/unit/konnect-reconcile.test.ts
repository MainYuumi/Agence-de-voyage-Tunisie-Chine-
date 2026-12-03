import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * reconcileKonnectPayment: the booking is confirmed only on Konnect's own answer, once.
 * The database, the Konnect API, the emails and next/server's after() are replaced by fakes.
 */
type Booking = { id: string; reference: string; status: string; user: { preferredLocale: string } };
type Payment = { id: string; bookingId: string; provider: string | null; providerRef: string | null; amountTnd: number; status: string; paidAt: Date | null; transactionId: string | null };

const db = { bookings: new Map<string, Booking>(), payments: new Map<string, Payment>() };
const remote = { status: "pending", amount: 0, token: "TND", orderId: null as string | null };
const calls = { konnect: 0, notified: 0 };

vi.mock("next/server", () => ({ after: (fn: () => unknown) => void fn() }));
vi.mock("@/lib/notifications", () => ({ notifyBookingConfirmed: async () => void calls.notified++ }));
vi.mock("@/lib/konnect", () => ({
  KonnectError: class extends Error {},
  getKonnectPayment: async () => (calls.konnect++, { ...remote }),
}));
vi.mock("@/lib/prisma", () => {
  const booking = {
    updateMany: async ({ where, data }: { where: { id: string; status: string }; data: { status: string } }) => {
      const b = db.bookings.get(where.id);
      if (!b || b.status !== where.status) return { count: 0 };
      b.status = data.status;
      return { count: 1 };
    },
  };
  const payment = {
    findUnique: async ({ where }: { where: { providerRef: string } }) => {
      const p = [...db.payments.values()].find((x) => x.providerRef === where.providerRef);
      return p ? { ...p, booking: db.bookings.get(p.bookingId) } : null;
    },
    update: async ({ where, data }: { where: { id?: string; bookingId?: string }; data: Partial<Payment> }) => {
      const p = [...db.payments.values()].find((x) => x.id === where.id || x.bookingId === where.bookingId)!;
      return Object.assign(p, data);
    },
  };
  return { prisma: { booking, payment, $transaction: async (fn: (tx: unknown) => unknown) => fn({ booking, payment }) } };
});

const { reconcileKonnectPayment } = await import("@/lib/payments");

beforeEach(() => {
  db.bookings.clear();
  db.payments.clear();
  db.bookings.set("b1", { id: "b1", reference: "JS-2026-ABC123", status: "PENDING", user: { preferredLocale: "zh" } });
  db.payments.set("p1", { id: "p1", bookingId: "b1", provider: "KONNECT", providerRef: "ref-1", amountTnd: 13_192_000, status: "PENDING", paidAt: null, transactionId: null });
  Object.assign(remote, { status: "pending", amount: 13_192_000, token: "TND", orderId: "JS-2026-ABC123" });
  calls.konnect = 0;
  calls.notified = 0;
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("revérification Konnect", () => {
  it("référence inconnue : ignorée, sans appel à Konnect", async () => {
    expect(await reconcileKonnectPayment("forged")).toEqual({ state: "unknown" });
    expect(calls.konnect).toBe(0);
  });

  it("paiement en attente chez Konnect : rien ne change", async () => {
    expect((await reconcileKonnectPayment("ref-1")).state).toBe("pending");
    expect(db.bookings.get("b1")!.status).toBe("PENDING");
  });

  it("payé (completed, montant, TND, référence) : confirmé, emails envoyés une fois", async () => {
    remote.status = "completed";
    expect(await reconcileKonnectPayment("ref-1", "fr")).toEqual({ state: "paid", reference: "JS-2026-ABC123", locale: "fr" });
    expect(db.bookings.get("b1")!.status).toBe("CONFIRMED");
    expect(db.payments.get("p1")).toMatchObject({ status: "SUCCEEDED", provider: "KONNECT", transactionId: "ref-1" });
    expect(calls.notified).toBe(1);
  });

  it("idempotent : webhooks répétés ou simultanés ne confirment qu'une fois", async () => {
    remote.status = "completed";
    await Promise.all([reconcileKonnectPayment("ref-1"), reconcileKonnectPayment("ref-1"), reconcileKonnectPayment("ref-1")]);
    await reconcileKonnectPayment("ref-1");
    expect(db.bookings.get("b1")!.status).toBe("CONFIRMED");
    expect(calls.notified).toBe(1);
  });

  it.each([
    ["montant différent", { amount: 13_191_000 }],
    ["autre devise", { token: "EUR" }],
    ["autre réservation", { orderId: "JS-2026-ZZZ999" }],
  ])("%s : refusé", async (_label, change) => {
    Object.assign(remote, { status: "completed" }, change);
    expect((await reconcileKonnectPayment("ref-1")).state).toBe("mismatch");
    expect(db.bookings.get("b1")!.status).toBe("PENDING");
    expect(calls.notified).toBe(0);
  });

  it("payé après une annulation : enregistré pour remboursement, réservation non réactivée", async () => {
    remote.status = "completed";
    db.bookings.get("b1")!.status = "CANCELLED";
    expect((await reconcileKonnectPayment("ref-1")).state).toBe("cancelled");
    expect(db.bookings.get("b1")!.status).toBe("CANCELLED");
    expect(db.payments.get("p1")!.status).toBe("SUCCEEDED");
    expect(calls.notified).toBe(0);
  });
});
