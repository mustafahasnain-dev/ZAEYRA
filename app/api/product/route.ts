import { NextResponse } from "next/server";
import { getProductBySlug, getProducts } from "@/lib/woo";

/** Options and variations for the quick-add panel, plus a few other pieces to look at. */
export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get("slug")?.slice(0, 120) ?? "";
  try {
    const [product, all] = await Promise.all([slug ? getProductBySlug(slug) : null, getProducts()]);
    if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const own = new Set(product.categories.map((c) => c.id));
    const others = all.filter((p) => p.id !== product.id);
    const more = [...new Set([...others.filter((p) => p.categories.some((c) => own.has(c.id))), ...others])].slice(0, 4);
    return NextResponse.json({ product, more });
  } catch { return NextResponse.json({ error: "Unavailable" }, { status: 502 }); }
}
