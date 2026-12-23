"use client";

import { Icon } from "./Icons";
import { useWishlist, type SavedItem } from "./Providers";
import type { Product } from "@/lib/woo/types";

export const toSaved = (p: Product): SavedItem => ({
  id: p.id, slug: p.slug, name: p.name, price: p.price, priceMax: p.priceMax, type: p.type,
  image: p.image ? { src: p.image.src, alt: p.image.alt } : null,
});

export function HeartButton({ product, className = "", showLabel = false }: { product: Product; className?: string; showLabel?: boolean }) {
  const { has, toggle } = useWishlist();
  const saved = has(product.id);
  return (
    <button type="button" aria-pressed={saved} aria-label={saved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
      onClick={(e) => { e.preventDefault(); toggle(toSaved(product)); }}
      className={`flex min-h-touch min-w-touch items-center justify-center gap-2 ${saved ? "text-z-accent" : "text-ink"} ${className}`}>
      <Icon name={saved ? "heart-fill" : "heart"} width={20} height={20} />
      {showLabel && <span className="text-[13px]">{saved ? "Saved" : "Save"}</span>}
    </button>
  );
}
