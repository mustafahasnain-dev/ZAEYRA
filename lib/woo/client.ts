import "server-only";
import "./trust";

export const WP_URL = (process.env.WP_URL ?? "https://dash.zaeyra.com").replace(/\/$/, "");
export const STORE_API = `${WP_URL}/wp-json/wc/store/v1`;
export const WC_API = `${WP_URL}/wp-json/wc/v3`;
export const WP_API = `${WP_URL}/wp-json/wp/v2`;

/** WordPress upload addresses become same-site ones (see app/wp-media). */
export const mediaUrl = (src: string) => src.startsWith(`${WP_URL}/wp-content/uploads/`) ? `/wp-media/${src.slice(`${WP_URL}/wp-content/uploads/`.length)}` : src;

export class WooError extends Error {
  constructor(message: string, public status: number) {
    super(message);
    this.name = "WooError";
  }
}

/** Cached public read (Store API / wp/v2). Revalidated every 5 minutes. */
export async function publicGet<T>(url: string, revalidate = 300): Promise<T> {
  const res = await fetch(url, { next: { revalidate, tags: ["woo"] }, headers: { Accept: "application/json" }, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new WooError(`Request failed (${res.status})`, res.status);
  return (await res.json()) as T;
}

/** Authenticated wc/v3 read. Keys stay on the server. Returns null if keys are not configured. */
export async function wcAdminGet<T>(path: string, revalidate = 300): Promise<T | null> {
  const key = process.env.WC_CONSUMER_KEY;
  const secret = process.env.WC_CONSUMER_SECRET;
  if (!key || !secret) return null;
  const auth = Buffer.from(`${key}:${secret}`).toString("base64");
  const res = await fetch(`${WC_API}${path}`, {
    headers: { Authorization: `Basic ${auth}`, Accept: "application/json" },
    next: { revalidate, tags: ["woo"] }, signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  if (!res || !res.ok) return null;
  return (await res.json()) as T;
}
