import "server-only";
import { cookies } from "next/headers";
import { STORE_API, WooError } from "./client";
import { stripHtml } from "../format";
import type { Cart, CartLine } from "./types";

const COOKIE = "zaeyra_cart_token";
const NONCE_COOKIE = "zaeyra_cart_nonce";

interface RawCart {
  items: {
    key: string; id: number; name: string; permalink: string; quantity: number;
    images: { id: number; src: string; thumbnail: string; alt: string }[];
    variation: { attribute: string; value: string }[];
    prices: { price: string; currency_minor_unit: number };
    totals: { line_total: string; line_subtotal: string; currency_minor_unit: number };
  }[];
  items_count: number;
  totals: { total_items: string; total_price: string; currency_minor_unit: number };
}

const rupees = (v: string, unit: number) => Number(v) / 10 ** unit;

function mapCart(raw: RawCart): Cart {
  const unit = raw.totals.currency_minor_unit ?? 2;
  const items: CartLine[] = raw.items.map((i) => ({
    key: i.key,
    id: i.id,
    name: stripHtml(i.name),
    slug: i.permalink.split("/").filter(Boolean).pop() ?? "",
    quantity: i.quantity,
    unitPrice: rupees(i.prices.price, i.prices.currency_minor_unit ?? unit),
    lineTotal: rupees(i.totals.line_subtotal, i.totals.currency_minor_unit ?? unit),
    image: i.images[0] ? { id: i.images[0].id, src: i.images[0].src, thumbnail: i.images[0].thumbnail, alt: `${stripHtml(i.name)}, ZAEYRA leather` } : null,
    meta: i.variation.map((v) => ({ name: v.attribute, value: v.value })),
  }));
  return { items, count: raw.items_count, subtotal: rupees(raw.totals.total_items, unit), total: rupees(raw.totals.total_price, unit) };
}

/**
 * Store API calls with a Cart-Token kept in an httpOnly cookie on this domain.
 * Writes need a Nonce, which the Store API returns on any GET for the same token.
 */
async function call(method: "GET" | "POST", path: string, body?: unknown): Promise<{ raw: RawCart }> {
  const jar = await cookies();
  let token = jar.get(COOKIE)?.value;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (token) headers["Cart-Token"] = token;

  // Reuse the stored nonce for writes: one round trip instead of two. Fall back to priming with a GET.
  let nonce: string | null = method === "POST" ? jar.get(NONCE_COOKIE)?.value ?? null : null;
  let prime: Response | null = null;
  if (method === "GET" || !nonce || !token) {
    prime = await fetch(`${STORE_API}/cart`, { headers, cache: "no-store", signal: AbortSignal.timeout(15000) });
    token = prime.headers.get("Cart-Token") ?? token;
    nonce = prime.headers.get("Nonce") ?? nonce;
  }
  let res = prime as Response;

  if (method === "POST") {
    res = await fetch(`${STORE_API}${path}`, {
      method,
      headers: { ...headers, "Content-Type": "application/json", ...(token ? { "Cart-Token": token } : {}), ...(nonce ? { Nonce: nonce } : {}) },
      body: JSON.stringify(body ?? {}),
      cache: "no-store",
    });
    token = res.headers.get("Cart-Token") ?? token;
    if (res.status === 401 && !prime) { jar.delete(NONCE_COOKIE); return call(method, path, body); } // stale nonce: retry once with a fresh one
  }
  const freshNonce = res.headers.get("Nonce") ?? nonce;
  if (freshNonce) jar.set(NONCE_COOKIE, freshNonce, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 10 });

  if (token) jar.set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new WooError(stripHtml(err.message ?? "Cart request failed"), res.status);
  }
  return { raw: (await res.json()) as RawCart };
}

export async function getCart(): Promise<Cart> {
  return mapCart((await call("GET", "/cart")).raw);
}

export async function addToCart(id: number, quantity: number): Promise<Cart> {
  // `id` is the variation id for variable products; WooCommerce resolves the parent and attributes.
  return mapCart((await call("POST", "/cart/add-item", { id, quantity })).raw);
}

export async function updateCartItem(key: string, quantity: number): Promise<Cart> {
  return mapCart((await call("POST", "/cart/update-item", { key, quantity })).raw);
}

export async function removeCartItem(key: string): Promise<Cart> {
  return mapCart((await call("POST", "/cart/remove-item", { key })).raw);
}
