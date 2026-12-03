import { NextResponse, type NextRequest } from "next/server";
import { reconcileKonnectPayment } from "@/lib/payments";
import { LOCALES, type Locale } from "@/lib/constants";
import { localePath, SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

/**
 * Konnect webhook: GET /api/konnect/webhook/<langue>?payment_ref=…, on every status change of a
 * payment. Unsigned, so nothing in the request is trusted: the status is read back from Konnect
 * (reconcileKonnectPayment), and repeated calls change nothing once the booking is confirmed.
 * The language segment (the page the client paid from) sets the language of the emails and of the return page.
 *
 * Konnect also sends the payer's browser here after the payment page (the webhook replaces the
 * deprecated successUrl / failUrl): a browser is redirected to the booking, Konnect's server gets JSON.
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ lang?: string[] }> }) {
  const segment = (await params).lang?.[0];
  const locale = (LOCALES as readonly string[]).includes(segment ?? "") ? (segment as Locale) : undefined;
  const ref = req.nextUrl.searchParams.get("payment_ref")?.trim() ?? "";
  const valid = /^[A-Za-z0-9_-]{1,100}$/.test(ref);
  const result = valid ? await reconcileKonnectPayment(ref, locale) : ({ state: "unknown" } as const);
  const browser = (req.headers.get("accept") ?? "").includes("text/html");

  if (browser) {
    if (result.state === "unknown") return NextResponse.redirect(`${SITE_URL}${localePath(locale ?? "zh", "/compte")}`, 303);
    const page = result.state === "paid" ? "confirmation" : "paiement?retour=1";
    return NextResponse.redirect(`${SITE_URL}${localePath(result.locale, `/reservation/${result.reference}/${page}`)}`, 303);
  }
  // A 5xx asks Konnect to try again when we could not reach it; anything else is final.
  return NextResponse.json({ ok: result.state !== "error", state: result.state }, { status: result.state === "error" ? 502 : 200 });
}
