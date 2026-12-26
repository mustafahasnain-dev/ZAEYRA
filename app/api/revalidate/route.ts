import { createHmac, timingSafeEqual } from "crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, after } from "next/server";
import { GROUPS } from "@/lib/home-content";
import { getCategories } from "@/lib/woo";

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
  // Rebuild the main pages now, so the next shopper gets the new version rather than the old saved one.
  const slug = /"slug":"([a-z0-9%_-]+)"/.exec(body)?.[1];
  const pages = ["/", "/shop", "/shop/all", ...Object.keys(GROUPS).map((g) => `/shop/${g}`), ...(slug ? [`/product/${slug}`] : [])];
  const origin = new URL(req.url).origin;
  after(async () => {
    // Every WooCommerce category has its own page too.
    const categories = (await getCategories().catch(() => [])).map((c) => `/shop/${c.slug}`);
    const paths = [...new Set([...pages, ...categories])];
    await Promise.allSettled(paths.map((p) => fetch(origin + p, { cache: "no-store", signal: AbortSignal.timeout(30000) }).then((r) => r.arrayBuffer())));
  });
  return NextResponse.json({ ok: true, revalidated: true });
}
