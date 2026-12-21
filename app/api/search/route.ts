import { NextResponse } from "next/server";
import { getProducts } from "@/lib/woo";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim().slice(0, 60) ?? "";
  if (q.length < 2) return NextResponse.json([]);
  try { return NextResponse.json(await getProducts({ search: q, perPage: 24 })); }
  catch { return NextResponse.json({ error: "Search unavailable" }, { status: 502 }); }
}
