import { createHmac, timingSafeEqual } from "crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** WooCommerce webhook receiver: clears the cached catalogue so product changes show straight away. */
export async function POST(req: Request) {
  const secret = process.env.WC_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Webhook is not configured." }, { status: 503 });

  const body = await req.text();
  // When a webhook is first saved, WooCommerce sends an unsigned ping. Accept it, but change nothing.
  if (/^webhook_id=\d+$/.test(body)) return NextResponse.json({ ok: true });

  const sent = Buffer.from(req.headers.get("x-wc-webhook-signature") ?? "");
  const expected = Buffer.from(createHmac("sha256", secret).update(body).digest("base64"));
  if (sent.length !== expected.length || !timingSafeEqual(sent, expected)) return NextResponse.json({ error: "Invalid signature." }, { status: 401 });

  revalidateTag("woo");
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true, revalidated: true });
}
