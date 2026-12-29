import "server-only";
import { cookies } from "next/headers";
import { STORE_API, WooError, mediaUrl } from "./client";
import { stripHtml } from "../format";
import { STORE_CURRENCY, isPaymentMethod, type CheckoutDetails, type PaymentMethod } from "../checkout";
import type { Cart, CartLine, DeliveryRate } from "./types";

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
  totals: { total_items: string; total_price: string; total_shipping: string | null; currency_code: string; currency_minor_unit: number };
  payment_methods: string[];
  needs_shipping: boolean;
  shipping_rates: { package_id: number | string; shipping_rates: { rate_id: string; name: string; price: string; selected: boolean; currency_minor_unit: number }[] }[];
}

/** Once an order qualifies for free delivery, the paid options are not offered. */
function freeFirst(rates: DeliveryRate[]): DeliveryRate[] {
  const free = rates.filter((r) => r.id.startsWith("free_shipping"));
  return rates.filter((r) => !free.some((f) => f.packageId === r.packageId) || r.id.startsWith("free_shipping"));
}

async function applyFree(cart: Cart): Promise<Cart> {
  const free = cart.deliveryRates.find((r) => r.id.startsWith("free_shipping"));
  return free && !free.selected ? selectDelivery(free.packageId, free.id) : cart;
}

const rupees = (v: string, unit: number) => Number(v) / 10 ** unit;

function mapCart(raw: RawCart): Cart {
  const unit = raw.totals.currency_minor_unit ?? 2;
  const items: CartLine[] = raw.items.map((i) => ({
    key: i.key,
    id: i.id,
    name: stripHtml(i.name),
    slug: i.permalink.split("?")[0].split("/").filter(Boolean).pop() ?? "",
    quantity: i.quantity,
    unitPrice: rupees(i.prices.price, i.prices.currency_minor_unit ?? unit),
    lineTotal: rupees(i.totals.line_subtotal, i.totals.currency_minor_unit ?? unit),
    image: i.images[0] ? { id: i.images[0].id, src: mediaUrl(i.images[0].src), thumbnail: mediaUrl(i.images[0].thumbnail), alt: `${stripHtml(i.name)}, ZAEYRA leather` } : null,
    meta: i.variation.map((v) => ({ name: v.attribute, value: v.value })),
  }));
  // The site shows PKR. If WooCommerce is set to another currency, an order would record the wrong amount, so offer no payment.
  const currencyOk = raw.totals.currency_code === STORE_CURRENCY;
  return {
    items, count: raw.items_count,
    subtotal: rupees(raw.totals.total_items, unit), delivery: rupees(raw.totals.total_shipping ?? "0", unit), total: rupees(raw.totals.total_price, unit),
    paymentMethods: currencyOk ? (raw.payment_methods ?? []).filter(isPaymentMethod) : [],
    needsDelivery: raw.needs_shipping,
    deliveryRates: freeFirst((raw.shipping_rates ?? []).flatMap((p) => p.shipping_rates.map((r) => ({ packageId: String(p.package_id), id: r.rate_id, name: stripHtml(r.name), price: rupees(r.price, r.currency_minor_unit ?? unit), selected: r.selected })))),
  };
}

/**
 * Store API calls with a Cart-Token kept in an httpOnly cookie on this domain.
 * Writes need a Nonce, which the Store API returns on any GET for the same token.
 */
async function call<T = RawCart>(method: "GET" | "POST", path: string, body?: unknown): Promise<{ raw: T }> {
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
      cache: "no-store", signal: AbortSignal.timeout(30000),
    });
    token = res.headers.get("Cart-Token") ?? token;
    if (res.status === 401 && !prime) { jar.delete(NONCE_COOKIE); return call<T>(method, path, body); } // stale nonce: retry once with a fresh one
  }
  const freshNonce = res.headers.get("Nonce") ?? nonce;
  if (freshNonce) jar.set(NONCE_COOKIE, freshNonce, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 10 });

  if (token) jar.set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new WooError(stripHtml(err.message ?? "Cart request failed"), res.status);
  }
  return { raw: (await res.json()) as T };
}

export async function getCart(): Promise<Cart> {
  // No token means this visitor has never added anything, so there is nothing to ask WordPress for.
  if (!(await cookies()).get(COOKIE)) return { items: [], count: 0, subtotal: 0, delivery: 0, total: 0, paymentMethods: [], needsDelivery: false, deliveryRates: [] };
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

/* ---------------- Checkout ---------------- */

/** Sets the province so WooCommerce returns the matching delivery options and total. */
export async function quoteDelivery(province: string): Promise<Cart> {
  const address = { country: "PK", state: province };
  return applyFree(mapCart((await call("POST", "/cart/update-customer", { billing_address: address, shipping_address: address })).raw));
}

export async function selectDelivery(packageId: string, rateId: string): Promise<Cart> {
  return mapCart((await call("POST", "/cart/select-shipping-rate", { package_id: /^\d+$/.test(packageId) ? Number(packageId) : packageId, rate_id: rateId })).raw);
}

interface RawOrder { order_id: number; order_number?: string; status: string; payment_result?: { payment_status: string } | null }

/** Creates the WooCommerce order. Returns the updated cart instead when the total no longer matches what the shopper saw. */
export async function placeOrder(d: CheckoutDetails, payment: PaymentMethod, expectedTotal: number): Promise<{ orderNumber: string } | { changed: Cart }> {
  const address = { first_name: d.firstName, last_name: d.lastName, company: "", address_1: d.line1, address_2: "", city: d.city, state: d.province, postcode: d.postcode, country: "PK", phone: d.phone };
  const billing = { ...address, email: d.email };
  const cart = await applyFree(mapCart((await call("POST", "/cart/update-customer", { billing_address: billing, shipping_address: address })).raw));

  if (!cart.items.length) throw new WooError("Your bag is empty.", 400);
  if (!cart.paymentMethods.includes(payment)) throw new WooError("This payment method isn’t available right now.", 400);
  if (cart.needsDelivery && !cart.deliveryRates.some((r) => r.selected)) throw new WooError("We don’t deliver to this address yet.", 400);
  if (cart.total !== expectedTotal) return { changed: cart };

  const { raw } = await call<RawOrder>("POST", "/checkout", { billing_address: billing, shipping_address: address, payment_method: payment, payment_data: [], customer_note: "" });
  if (raw.payment_result && raw.payment_result.payment_status !== "success") throw new WooError("Your order couldn’t be completed. Please choose another payment method.", 400);
  return { orderNumber: String(raw.order_number ?? raw.order_id) };
}
