/**
 * Local stand-in for the Konnect API v2 (docs.konnect.network), used by the end-to-end tests:
 *   POST /api/v2/payments/init-payment   (header x-api-key, receiverWalletId) → { payUrl, paymentRef }
 *   GET  /api/v2/payments/:paymentRef    → { payment: { status, amount, token, orderId, … } }
 *   GET  /pay?payment_ref=…              payment page (links « Payer » / « Échec »): like Konnect, it calls
 *                                        the webhook (GET ?payment_ref=…, twice, to check idempotence) and
 *                                        sends the browser to it
 *   GET  /__state, POST /__control/:ref, POST /__fail-init   inspection and manipulation by the tests
 * Usage: npx tsx tests/support/konnect-mock.ts [port]
 */
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { randomBytes } from "node:crypto";

export const MOCK_API_KEY = "e2e-konnect-key";
export const MOCK_WALLET_ID = "e2e-konnect-wallet";

type MockPayment = { id: string; status: string; amount: number; token: string; orderId: string; webhook: string; body: Record<string, unknown> };

const port = Number(process.argv[2] || 3199);
const payments = new Map<string, MockPayment>();
const webhookCalls: { url: string; status: number | string }[] = [];
let failNextInit = false;

const json = (res: ServerResponse, status: number, body: unknown) => {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
};
const readBody = (req: IncomingMessage) =>
  new Promise<string>((resolve) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => resolve(body));
  });

async function callWebhook(p: MockPayment) {
  const url = `${p.webhook}?payment_ref=${p.id}`;
  const status = await fetch(url, { headers: { Accept: "application/json" } })
    .then((r) => r.status)
    .catch((e: Error) => `error ${e.message}`);
  webhookCalls.push({ url, status });
}

createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://localhost:${port}`);

  if (url.pathname === "/api/v2/payments/init-payment" && req.method === "POST") {
    if (req.headers["x-api-key"] !== MOCK_API_KEY) return json(res, 401, { errors: [{ message: "Unauthorized" }] });
    if (failNextInit) {
      failNextInit = false;
      return json(res, 500, { errors: [{ message: "Internal error" }] });
    }
    const body = JSON.parse(await readBody(req)) as Record<string, unknown>;
    if (body.receiverWalletId !== MOCK_WALLET_ID) return json(res, 400, { errors: [{ message: "Unknown wallet" }] });
    const id = randomBytes(12).toString("hex");
    payments.set(id, { id, status: "pending", amount: Number(body.amount), token: String(body.token), orderId: String(body.orderId), webhook: String(body.webhook), body });
    return json(res, 200, { payUrl: `http://localhost:${port}/pay?payment_ref=${id}`, paymentRef: id });
  }

  const detail = url.pathname.match(/^\/api\/v2\/payments\/([^/]+)$/);
  if (detail && req.method === "GET") {
    if (req.headers["x-api-key"] !== MOCK_API_KEY) return json(res, 401, { errors: [{ message: "Unauthorized" }] });
    const p = payments.get(detail[1]);
    if (!p) return json(res, 404, { errors: [{ message: "Payment not found" }] });
    const paid = p.status === "completed";
    return json(res, 200, {
      payment: { id: p.id, status: p.status, amount: p.amount, amountDue: paid ? 0 : p.amount, reachedAmount: paid ? p.amount : 0, token: p.token, orderId: p.orderId, type: "immediate", transactions: [] },
    });
  }

  if (url.pathname === "/pay") {
    const p = payments.get(url.searchParams.get("payment_ref") ?? "");
    if (!p) return json(res, 404, { error: "unknown payment" });
    const outcome = url.searchParams.get("outcome");
    if (outcome) {
      if (outcome === "success") p.status = "completed";
      await Promise.all([callWebhook(p), callWebhook(p)]);
      res.writeHead(302, { Location: `${p.webhook}?payment_ref=${p.id}` });
      return res.end();
    }
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(
      `<!doctype html><html lang="fr"><title>Konnect (simulateur)</title><h1>Konnect (simulateur)</h1><p id="amount">${p.amount}</p><p id="order">${p.orderId}</p>` +
        `<a id="pay-ok" href="/pay?payment_ref=${p.id}&outcome=success">Payer</a> <a id="pay-ko" href="/pay?payment_ref=${p.id}&outcome=fail">Échec</a></html>`,
    );
  }

  if (url.pathname === "/__state") return json(res, 200, { payments: [...payments.values()], webhookCalls });
  const control = url.pathname.match(/^\/__control\/([^/]+)$/);
  if (control && req.method === "POST") {
    const p = payments.get(control[1]);
    if (!p) return json(res, 404, {});
    Object.assign(p, JSON.parse(await readBody(req)));
    return json(res, 200, p);
  }
  if (url.pathname === "/__fail-init" && req.method === "POST") {
    failNextInit = true;
    return json(res, 200, { ok: true });
  }
  if (url.pathname === "/__health") return json(res, 200, { ok: true });
  json(res, 404, { error: "no route" });
}).listen(port, () => console.log(`[konnect-mock] http://localhost:${port}`));
