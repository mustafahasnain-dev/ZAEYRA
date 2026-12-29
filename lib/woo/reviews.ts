import "server-only";
import { STORE_API, publicGet } from "./client";
import { stripHtml } from "../format";

export interface Review { id: number; productId: number; name: string; product: string; rating: number; text: string; verified: boolean }

interface RawReview { id: number; product_id: number; reviewer: string; product_name: string; rating: number; review: string; verified: boolean }

/** Real, approved WooCommerce reviews only. An empty list means the store has none yet. */
export async function getReviews(): Promise<Review[]> {
  const raw = await publicGet<RawReview[]>(`${STORE_API}/products/reviews?per_page=100&orderby=date&order=desc`, 600);
  return raw.map((r) => ({ id: r.id, productId: r.product_id, name: stripHtml(r.reviewer), product: stripHtml(r.product_name), rating: r.rating, text: stripHtml(r.review), verified: r.verified }));
}
