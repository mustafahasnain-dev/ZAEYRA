import "server-only";
import { cache } from "react";
import { STORE_API, publicGet, wcAdminGet, mediaUrl } from "./client";
import { stripHtml } from "../format";
import type {
  Category, Product, WooImage, ProductDetail, VariantOption, Variation, WooStoreCategory, WooStoreProduct,
} from "./types";

const decodeName = (s: string) => stripHtml(s);

/** Drop srcset blobs so RSC payloads stay small; give every image a descriptive alt. */
const slim = (i: WooImage | undefined, name: string): WooImage | null => i ? { id: i.id, src: mediaUrl(i.src), thumbnail: mediaUrl(i.thumbnail), alt: i.alt && !/^zr-/i.test(i.alt) ? i.alt : name } : null;

/** Store API prices are minor units; the backend currency symbol is ignored, we always show PKR. */
function toRupees(minor: string | undefined, unit: number): number {
  const n = Number(minor ?? 0);
  return Number.isFinite(n) ? n / 10 ** unit : 0;
}

function colourTerms(p: WooStoreProduct): string[] {
  const attr = p.attributes.find((a) => a.taxonomy === "pa_color" || a.taxonomy === "pa_colour")
    ?? p.attributes.find((a) => /colou?r/i.test(a.name) && a.terms.length > 0);
  return attr ? attr.terms.flatMap((t) => t.name.split(/\s*\/\s*/)) : [];
}

export function mapProduct(p: WooStoreProduct): Product {
  const unit = p.prices.currency_minor_unit ?? 2;
  const price = toRupees(p.prices.price, unit);
  const range = (p.prices as unknown as { price_range: { min_amount: string; max_amount: string } | null }).price_range;
  return {
    id: p.id,
    slug: p.slug,
    name: decodeName(p.name),
    type: p.type === "variable" ? "variable" : "simple",
    price: range ? toRupees(range.min_amount, unit) : price,
    priceMax: range ? toRupees(range.max_amount, unit) : price,
    image: slim(p.images[0], `${decodeName(p.name)}, ZAEYRA leather`),
    images: p.images.map((i, n) => slim(i, `${decodeName(p.name)}, view ${n + 1}`)!),
    categories: p.categories.map((c) => ({ ...c, name: decodeName(c.name) })),
    colours: colourTerms(p),
    inStock: p.is_in_stock,
    rating: Number(p.average_rating) || 0,
    reviewCount: p.review_count ?? 0,
    shortDescription: stripHtml(p.short_description ?? ""),
    description: stripHtml(p.description ?? ""),
  };
}

/**
 * The whole catalogue (18 products) is fetched ONCE per revalidation window and shared by
 * every screen. React cache() dedupes it within a render; the Next data cache shares it across requests.
 */
const loadCatalogue = cache(() => publicGet<WooStoreProduct[]>(`${STORE_API}/products?per_page=100`, 600));

export async function getProducts(opts: { category?: number | string; search?: string; perPage?: number; orderby?: string; order?: "asc" | "desc"; include?: number[] } = {}): Promise<Product[]> {
  let raw = await loadCatalogue();
  if (opts.category) raw = raw.filter((p) => p.categories.some((c) => c.id === Number(opts.category)));
  if (opts.include?.length) raw = raw.filter((p) => opts.include!.includes(p.id));
  if (opts.search) {
    const q = opts.search.toLowerCase();
    raw = raw.filter((p) => `${p.name} ${p.short_description} ${p.categories.map((c) => c.name).join(" ")}`.toLowerCase().includes(q));
  }
  if (opts.orderby === "date") raw = [...raw].sort((a, b) => (opts.order === "asc" ? a.id - b.id : b.id - a.id));
  const newest = new Set((await loadCatalogue()).map((p) => p.id).sort((a, b) => b - a).slice(0, 4));
  return raw.slice(0, opts.perPage ?? 100).map((p) => ({ ...mapProduct(p), isNew: newest.has(p.id) }));
}

export async function getNewProducts(limit = 4): Promise<Product[]> {
  return getProducts({ perPage: limit, orderby: "date", order: "desc" });
}

export async function getCategories(): Promise<Category[]> {
  const raw = await publicGet<WooStoreCategory[]>(`${STORE_API}/products/categories?per_page=100&hide_empty=false`, 600);
  const order = ["womens-handbags", "womens-wallets", "mens-wallets", "belts", "card-holders", "travel-accessories", "laptop-sleeves", "other-leather-accessories"];
  return raw
    .filter((c) => c.slug !== "uncategorized")
    .map((c) => ({ id: c.id, slug: c.slug, name: decodeName(c.name), count: c.count, image: slim(c.image ?? undefined, `${decodeName(c.name)} category`) }))
    .sort((a, b) => (order.indexOf(a.slug) + 100) % 100 - (order.indexOf(b.slug) + 100) % 100);
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  return (await getCategories()).find((c) => c.slug === slug) ?? null;
}

export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  const raw = (await loadCatalogue()).find((p) => p.slug === slug)
    ?? (await publicGet<WooStoreProduct[]>(`${STORE_API}/products?slug=${encodeURIComponent(slug)}`, 600))[0];
  if (!raw) return null;
  const base = mapProduct(raw);

  let options: VariantOption[] = [];
  let variations: Variation[] = [];
  let images = base.images;

  if (raw.type === "variable") {
    // Only taxonomy attributes that drive variations (skips stray custom attributes such as a duplicate "Colour").
    const driving = raw.attributes.filter((a) => a.has_variations && a.terms.length > 0);
    options = driving.map((a) => ({ name: a.name, slug: a.taxonomy ?? a.name, terms: [...a.terms].sort((x, y) => (parseFloat(x.name) || 0) - (parseFloat(y.name) || 0) || x.name.localeCompare(y.name)) }));

    const full = await publicGet<WooStoreProduct[]>(`${STORE_API}/products?type=variation&parent=${raw.id}&per_page=100`, 600);
    const byId = new Map(full.map((v) => [v.id, v]));
    const unit = raw.prices.currency_minor_unit ?? 2;

    variations = raw.variations.flatMap((v) => {
      // Drop "any size" placeholder variations: every driving attribute must be set.
      const values: Record<string, string> = {};
      for (const a of v.attributes) if (a.value) values[a.name] = a.value;
      if (!driving.every((d) => values[d.name])) return [];
      const detail = byId.get(v.id);
      if (!detail) return [];
      return [{
        id: v.id,
        price: toRupees(detail.prices.price, unit),
        inStock: detail.is_in_stock,
        image: slim(detail.images[0], `${decodeName(detail.name)}, ZAEYRA leather`),
        values,
      }];
    });

    // The same photo is sometimes uploaded twice (PNG and WebP). Match by file name and keep the gallery's copy.
    const file = (src: string) => src.split("/").pop()!.replace(/\.\w+$/, "").toLowerCase();
    const known = new Map(images.map((i) => [file(i.src), i]));
    for (const v of variations) {
      if (!v.image) continue;
      const same = known.get(file(v.image.src));
      if (same) v.image = same;
      else { images = [...images, v.image]; known.set(file(v.image.src), v.image); }
    }
    const prices = variations.map((v) => v.price).filter((p) => p > 0);
    if (prices.length) { base.price = Math.min(...prices); base.priceMax = Math.max(...prices); }
  }

  return { ...base, images, options, variations };
}

/** "Carries well with": wc/v3 upsells/related if keys exist, else other categories. */
export async function getPairings(product: Product, limit = 4): Promise<Product[]> {
  const rel = await wcAdminGet<{ upsell_ids: number[]; cross_sell_ids: number[]; related_ids: number[] }>(
    `/products/${product.id}?_fields=upsell_ids,cross_sell_ids,related_ids`,
  );
  const ids = [...(rel?.upsell_ids ?? []), ...(rel?.cross_sell_ids ?? [])].filter((i) => i !== product.id);
  if (ids.length) {
    const found = await getProducts({ include: ids.slice(0, limit) });
    if (found.length) return found;
  }
  const all = await getProducts();
  const own = new Set(product.categories.map((c) => c.id));
  return all.filter((p) => p.id !== product.id && !p.categories.some((c) => own.has(c.id))).slice(0, limit);
}
