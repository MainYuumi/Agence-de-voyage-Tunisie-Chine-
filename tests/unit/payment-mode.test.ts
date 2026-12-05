import { beforeEach, describe, expect, it, vi } from "vitest";

const state = { keys: false, demo: false };
vi.mock("@/lib/env", () => ({ konnectSettings: () => (state.keys ? { apiKey: "k", walletId: "w" } : null) }));
vi.mock("@/lib/site", () => ({
  get DEMO_MODE() {
    return state.demo;
  },
}));
vi.mock("@/lib/prisma", () => ({ prisma: {} }));
vi.mock("@/lib/konnect", () => ({ getKonnectPayment: vi.fn(), KonnectError: class extends Error {} }));
vi.mock("@/lib/notifications", () => ({ notifyBookingConfirmed: vi.fn() }));
vi.mock("next/server", () => ({ after: vi.fn() }));

describe("réservation en ligne selon les clés Konnect", () => {
  beforeEach(() => {
    state.keys = false;
    state.demo = false;
  });

  it("sans clés, hors tests : réservation et paiement fermés (devis)", async () => {
    const { onlineBooking, paymentMode } = await import("@/lib/payments");
    expect(paymentMode()).toBe("unavailable");
    expect(onlineBooking()).toBe(false);
  });

  it("clés ajoutées : réservation et paiement Konnect rouverts", async () => {
    state.keys = true;
    const { onlineBooking, paymentMode } = await import("@/lib/payments");
    expect(paymentMode()).toBe("konnect");
    expect(onlineBooking()).toBe(true);
  });

  it("mode test sans clés : paiement de remplacement", async () => {
    state.demo = true;
    const { onlineBooking, paymentMode } = await import("@/lib/payments");
    expect(paymentMode()).toBe("simulated");
    expect(onlineBooking()).toBe(true);
  });
});
