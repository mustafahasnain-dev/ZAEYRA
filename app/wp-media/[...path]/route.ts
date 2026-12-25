import { WP_URL } from "@/lib/woo/client";

/** Serves WordPress uploads from our own address, so browsers never connect to the WordPress host. */
export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  if (path.some((p) => p === "." || p === ".." || p.includes("/") || p.includes("\\"))) return new Response("Not found", { status: 404 });
  const res = await fetch(`${WP_URL}/wp-content/uploads/${path.map(encodeURIComponent).join("/")}`, { cache: "no-store", signal: AbortSignal.timeout(20000) }).catch(() => null);
  const type = res?.headers.get("content-type") ?? "";
  if (!res?.ok || !/^image\/(jpeg|png|webp|avif|gif)/.test(type)) return new Response("Not found", { status: res?.status === 404 ? 404 : 502 });
  return new Response(res.body, { headers: { "Content-Type": type, "Cache-Control": "public, max-age=2592000, s-maxage=2592000", "X-Content-Type-Options": "nosniff" } });
}
