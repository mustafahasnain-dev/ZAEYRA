import { NextResponse } from "next/server";
import { addToCart, getCart, removeCartItem, updateCartItem } from "@/lib/woo";

export const dynamic = "force-dynamic";

function fail(e: unknown) {
  const message = e instanceof Error ? e.message : "Cart error";
  // A short technical code only (e.g. ETIMEDOUT), so connection problems can be diagnosed on the live site.
  const cause = (e as { cause?: { code?: string } })?.cause?.code ?? (e instanceof Error && e.name === "TimeoutError" ? "TIMEOUT" : undefined);
  console.error("cart request failed", message, cause ?? "");
  return NextResponse.json({ error: message, cause, node: process.versions.node }, { status: 502 });
}

export async function GET() {
  try { return NextResponse.json(await getCart()); } catch (e) { return fail(e); }
}

export async function POST(req: Request) {
  try {
    const b = (await req.json()) as { action: string; id?: number; key?: string; quantity?: number };
    const qty = Math.max(1, Math.min(10, Math.floor(b.quantity ?? 1)));
    if (b.action === "add" && b.id) return NextResponse.json(await addToCart(b.id, qty));
    if (b.action === "update" && b.key) return NextResponse.json(await updateCartItem(b.key, Math.max(0, Math.min(10, b.quantity ?? 1))));
    if (b.action === "remove" && b.key) return NextResponse.json(await removeCartItem(b.key));
    return NextResponse.json({ error: "Invalid cart action" }, { status: 400 });
  } catch (e) { return fail(e); }
}
