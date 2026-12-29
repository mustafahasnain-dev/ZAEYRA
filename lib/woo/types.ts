import type { PaymentMethod } from "../checkout";

export interface WooImage {
  id: number;
  src: string;
  thumbnail: string;
  alt: string;
}

export interface WooPrices {
  price: string;
  regular_price: string;
  currency_minor_unit: number;
}

export interface WooCategoryRef {
  id: number;
  name: string;
  slug: string;
}

export interface WooAttributeTerm {
  id: number;
  name: string;
  slug: string;
}

export interface WooAttribute {
  id: number;
  name: string;
  taxonomy: string | null;
  has_variations: boolean;
  terms: WooAttributeTerm[];
}

/** Raw Store API product (only the fields we read). */
export interface WooStoreProduct {
  id: number;
  name: string;
  slug: string;
  type: "simple" | "variable" | "variation" | string;
  parent: number;
  short_description: string;
  description: string;
  prices: WooPrices;
  images: WooImage[];
  categories: WooCategoryRef[];
  attributes: WooAttribute[];
  variations: { id: number; attributes: { name: string; value: string | null }[] }[];
  is_in_stock: boolean;
  is_purchasable: boolean;
  average_rating: string;
  review_count: number;
}

export interface WooStoreCategory {
  id: number;
  name: string;
  slug: string;
  count: number;
  parent: number;
  image: WooImage | null;
}

/* ---------- App-level models (what screens consume) ---------- */

export interface Product {
  id: number;
  slug: string;
  name: string;
  type: "simple" | "variable";
  /** PKR whole rupees. 0 means the backend has no price yet. */
  price: number;
  priceMax: number;
  image: WooImage | null;
  images: WooImage[];
  categories: WooCategoryRef[];
  colours: string[];
  inStock: boolean;
  /** One of the four most recently added pieces. */
  isNew?: boolean;
  rating: number;
  reviewCount: number;
  shortDescription: string;
  description: string;
}

export interface VariantOption {
  name: string; // "Color"
  slug: string; // taxonomy / attribute key
  terms: WooAttributeTerm[];
}

export interface Variation {
  id: number;
  price: number;
  inStock: boolean;
  image: WooImage | null;
  /** attribute name -> term slug, e.g. { Color: "noir", Size: "90-cm" } */
  values: Record<string, string>;
}

export interface ProductDetail extends Product {
  options: VariantOption[];
  variations: Variation[];
}

export interface Category {
  id: number;
  slug: string;
  name: string;
  count: number;
  image: WooImage | null;
}

export interface CartLine {
  key: string;
  id: number;
  name: string;
  slug: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  image: WooImage | null;
  meta: { name: string; value: string }[];
}

export interface Cart {
  items: CartLine[];
  count: number;
  subtotal: number;
  delivery: number;
  total: number;
  /** Usable payment methods. Empty when the store cannot take orders from this site. */
  paymentMethods: PaymentMethod[];
  needsDelivery: boolean;
  deliveryRates: DeliveryRate[];
}

export interface DeliveryRate { packageId: string; id: string; name: string; price: number; selected: boolean }
