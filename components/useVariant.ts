"use client";

import { useMemo, useState } from "react";
import type { ProductDetail } from "@/lib/woo/types";

export const isColour = (n: string) => /colou?r/i.test(n);

/** Option choices for a piece, and what they add up to: the matching variation, price, stock and button label. */
export function useVariant(product: ProductDetail) {
  const [selected, setSelected] = useState<Record<string, string>>(() => {
    const colour = product.options.find((o) => isColour(o.name));
    return colour ? { [colour.name]: colour.terms[0].slug } : {};
  });
  const isVariable = product.type === "variable";
  const match = useMemo(() => {
    if (!isVariable || !product.options.every((o) => selected[o.name])) return null;
    return product.variations.find((v) => product.options.every((o) => v.values[o.name] === selected[o.name])) ?? null;
  }, [isVariable, product, selected]);

  /** A term is available when some in-stock variation fits the other current selections. */
  const available = (optName: string, slug: string) =>
    product.variations.some((v) => v.inStock && v.values[optName] === slug &&
      product.options.every((o) => o.name === optName || !selected[o.name] || v.values[o.name] === selected[o.name]));

  // Show the chosen colour straight away, before a size is picked.
  const colour = product.options.find((o) => isColour(o.name));
  const shown = match ?? (colour && product.variations.find((v) => v.image && v.values[colour.name] === selected[colour.name]));
  const missing = product.options.find((o) => !selected[o.name]);
  const price = match ? match.price : product.price;
  const purchasable = isVariable ? !!match && match.inStock && match.price > 0 : product.inStock && product.price > 0;

  let label = "Add to bag";
  if (isVariable && missing) label = `Select ${missing.name.toLowerCase()}`;
  else if (!purchasable) label = price > 0 ? "Sold out" : "Unavailable";

  return {
    selected, available, label, price, purchasable,
    choose: (name: string, slug: string) => setSelected((s) => ({ ...s, [name]: slug })),
    priceMax: match ? undefined : product.priceMax,
    targetId: isVariable ? match?.id : product.id,
    image: shown?.image ?? product.image,
    meta: product.options.map((o) => ({ name: o.name, value: o.terms.find((t) => t.slug === selected[o.name])?.name ?? "" })),
  };
}
export type Variant = ReturnType<typeof useVariant>;
