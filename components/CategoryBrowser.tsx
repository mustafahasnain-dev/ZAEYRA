"use client";

import { useMemo, useState } from "react";
import type { Product } from "@/lib/woo/types";
import { ProductGrid } from "./ProductCard";
import { FilterSheet, DEFAULT_FILTERS, type FilterState } from "./FilterSheet";
import { CollectionChips } from "./CollectionChips";
import { EmptyState } from "./States";

export const applyFilters = (products: Product[], f: FilterState) => {
  const list = products.filter((p) => (!f.colours.length || p.colours.some((c) => f.colours.includes(c))) && (!f.stock || (f.stock === "in") === p.inStock));
  const by: Record<FilterState["sort"], ((a: Product, b: Product) => number) | null> = {
    featured: null, newest: (a, b) => b.id - a.id, oldest: (a, b) => a.id - b.id, az: (a, b) => a.name.localeCompare(b.name), za: (a, b) => b.name.localeCompare(a.name),
    "price-asc": (a, b) => a.price - b.price, "price-desc": (a, b) => b.price - a.price,
  };
  const sort = by[f.sort];
  return sort ? list.sort(sort) : list;
};

export function CategoryBrowser({ title, products, collections, current }: { title: string; products: Product[]; collections: { slug: string; title: string }[]; current: string }) {
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [open, setOpen] = useState(false);
  const visible = useMemo(() => applyFilters(products, filters), [products, filters]);
  const active = (filters.sort !== "featured" ? 1 : 0) + filters.colours.length + (filters.stock ? 1 : 0);

  return (
    <div className="z-wide pb-10">
      <div className="flex items-center justify-between gap-4 px-4 lg:px-7">
        <h1 className="font-sans text-[18px] font-semibold tracking-[-0.05em] text-z-accent">{title}</h1>
        {products.length > 0 && <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className="pill relative h-8 px-5 text-[13px] after:absolute after:-inset-1.5">Filter{active ? ` (${active})` : ""}</button>}
      </div>
      <div className="mb-3.5 mt-2.5 lg:mb-5"><CollectionChips items={collections} current={current} /></div>
      <p className="sr-only" aria-live="polite">{visible.length} {visible.length === 1 ? "piece" : "pieces"}</p>
      {products.length === 0 ? <EmptyState title="Coming soon" body="Pieces for this category are on their way." href="/shop/all" cta="Shop all" />
        : visible.length ? <ProductGrid products={visible} />
        : <div className="text-center"><EmptyState title="Nothing matches" body="Try removing a filter to see more of the collection." /><button type="button" className="pill h-11 px-6 text-[14px]" onClick={() => setFilters(DEFAULT_FILTERS)}>Clear all filters</button></div>}
      <FilterSheet open={open} onClose={() => setOpen(false)} state={filters} onApply={setFilters} products={products} />
    </div>
  );
}
