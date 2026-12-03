import "server-only";
import { z } from "zod";
import { konnectSettings } from "./env";

/**
 * Konnect payment gateway (API v2, docs.konnect.network). Two calls:
 * - POST /payments/init-payment: creates a payment link (amount in millimes for TND), returns payUrl + paymentRef;
 * - GET /payments/:paymentRef: the payment as Konnect sees it. Its `status` is the only proof of payment.
 * Konnect calls our webhook (GET ?payment_ref=…) on every status change, unsigned: the webhook
 * never trusts the call itself, it asks Konnect (lib/payments.ts).
 */

export class KonnectError extends Error {}

const TIMEOUT_MS = 10_000;

async function call(path: string, init: RequestInit = {}): Promise<unknown> {
  const settings = konnectSettings();
  if (!settings) throw new KonnectError("Konnect is not configured");
  let res: Response;
  try {
    res = await fetch(`${settings.apiUrl}${path}`, {
      ...init,
      headers: { "x-api-key": settings.apiKey, "Content-Type": "application/json", Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err) {
    throw new KonnectError(`network: ${err instanceof Error ? err.message : String(err)}`);
  }
  if (!res.ok) throw new KonnectError(`HTTP ${res.status}`);
  return res.json().catch(() => {
    throw new KonnectError("invalid JSON");
  });
}

const initResponse = z.object({ payUrl: z.string().url().startsWith("http"), paymentRef: z.string().min(1).max(200) });

export type InitPaymentInput = {
  /** Millimes. */
  amount: number;
  orderId: string;
  description: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  webhook: string;
  lifespanMinutes: number;
};

export async function initKonnectPayment(input: InitPaymentInput): Promise<z.infer<typeof initResponse>> {
  const settings = konnectSettings();
  if (!settings) throw new KonnectError("Konnect is not configured");
  if (!Number.isInteger(input.amount) || input.amount <= 0) throw new KonnectError("invalid amount");
  const json = await call("/payments/init-payment", {
    method: "POST",
    body: JSON.stringify({
      receiverWalletId: settings.walletId,
      token: "TND",
      amount: input.amount,
      type: "immediate",
      description: input.description,
      acceptedPaymentMethods: ["wallet", "bank_card", "e-DINAR"],
      lifespan: input.lifespanMinutes,
      checkoutForm: false,
      addPaymentFeesToAmount: false,
      firstName: input.firstName,
      lastName: input.lastName,
      phoneNumber: input.phoneNumber,
      email: input.email,
      orderId: input.orderId,
      webhook: input.webhook,
      theme: "light",
    }),
  });
  const parsed = initResponse.safeParse(json);
  if (!parsed.success) throw new KonnectError("unexpected init-payment response");
  return parsed.data;
}

const paymentResponse = z.object({
  payment: z.object({
    status: z.string(),
    amount: z.number(),
    token: z.string(),
    orderId: z.string().nullish(),
    reachedAmount: z.number().nullish(),
  }),
});

export type KonnectPayment = z.infer<typeof paymentResponse>["payment"];

/** The payment as Konnect records it ("completed" = paid; anything else = not paid yet or failed). */
export async function getKonnectPayment(paymentRef: string): Promise<KonnectPayment> {
  const json = await call(`/payments/${encodeURIComponent(paymentRef)}`);
  const parsed = paymentResponse.safeParse(json);
  if (!parsed.success) throw new KonnectError("unexpected payment response");
  return parsed.data.payment;
}
