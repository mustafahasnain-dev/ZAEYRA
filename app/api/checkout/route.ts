import { NextResponse } from "next/server";
import { WooError, placeOrder, quoteDelivery, selectDelivery } from "@/lib/woo";
import { PROVINCES, isPaymentMethod, validateDetails, type CheckoutDetails } from "@/lib/checkout";

export const dynamic = "force-dynamic";

const text = (v: unknown) => String(v ?? "").trim().slice(0, 200);

/** quote: delivery options for a province. rate: choose one. place: create the order. */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const placing = b.action === "place";
  try {
    if (b.action === "quote") {
      const province = text(b.province);
      if (!PROVINCES.some((p) => p.code === province)) return NextResponse.json({ error: "Choose your province." }, { status: 400 });
      return NextResponse.json({ cart: await quoteDelivery(province) });
    }
    if (b.action === "rate") return NextResponse.json({ cart: await selectDelivery(text(b.packageId), text(b.rateId)) });
    if (!placing) return NextResponse.json({ error: "Invalid checkout action" }, { status: 400 });

    const raw = (b.details ?? {}) as Record<string, unknown>;
    const details: CheckoutDetails = {
      email: text(raw.email), phone: text(raw.phone), firstName: text(raw.firstName), lastName: text(raw.lastName),
      line1: text(raw.line1), city: text(raw.city), province: text(raw.province), postcode: text(raw.postcode),
    };
    const errors = validateDetails(details);
    if (Object.keys(errors).length) return NextResponse.json({ error: "Please check the highlighted fields.", errors }, { status: 400 });
    const payment = text(b.payment);
    if (!isPaymentMethod(payment)) return NextResponse.json({ error: "Choose a payment method." }, { status: 400 });

    const result = await placeOrder(details, payment, Number(b.expectedTotal));
    if ("changed" in result) return NextResponse.json({ error: "Your total has changed. Please check it and place your order again.", cart: result.changed }, { status: 409 });
    return NextResponse.json(result);
  } catch (e) {
    if (e instanceof WooError && e.status < 500) return NextResponse.json({ error: e.message }, { status: 400 });
    console.error("Checkout failed", e instanceof Error ? e.message : e);
    // A timeout or server error can happen after the order was created, so never invite a blind retry.
    return NextResponse.json({
      error: placing ? "We couldn’t confirm whether your order went through. Please check your email before trying again." : "Delivery options are unavailable right now. Please try again.",
    }, { status: 502 });
  }
}
