"use client";

import { useMemo, useState } from "react";
import type { Product } from "@/lib/woo/types";
import { ProductGrid } from "./ProductCard";
import { FilterSheet, DEFAULT_FILTERS, type FilterState } from "./FilterSheet";
import { Icon } from "./Icons";
import { EmptyState } from "./States";

export function CategoryBrowser({ products }: { products: Product[] }) {
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [open, setOpen] = useState(false);

  const colourOptions = useMemo(() => [...new Set(products.flatMap((p) => p.colours))].sort(), [products]);

  const visible = useMemo(() => {
    let list = products.filter((p) =>
      (!filters.colours.length || p.colours.some((c) => filters.colours.includes(c))) && (!filters.inStockOnly || p.inStock));
    if (filters.sort === "newest") list = [...list].sort((a, b) => b.id - a.id);
    if (filters.sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (filters.sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, filters]);

  const activeCount = (filters.sort !== "featured" ? 1 : 0) + filters.colours.length + (filters.inStockOnly ? 1 : 0);
  const chipAll = filters.colours.length === 0;

  return (
    <>
      <div className="flex items-center gap-2 pb-5 pl-gutter md:pr-gutter">
        <div role="group" aria-label="Quick filters" className="scrollx flex flex-1 gap-2 overflow-x-auto">
          <button type="button" className="chip" aria-pressed={chipAll} onClick={() => setFilters({ ...filters, colours: [] })}>All</button>
          {colourOptions.map((c) => (
            <button key={c} type="button" className="chip" aria-pressed={filters.colours.length === 1 && filters.colours[0] === c} onClick={() => setFilters({ ...filters, colours: [c] })}>{c}</button>
          ))}
        </div>
        <button type="button" onClick={() => setOpen(true)} aria-label={`Sort and filter${activeCount ? `, ${activeCount} active` : ""}`} className="relative flex min-h-touch min-w-touch items-center justify-center border-l border-hairline pr-2">
          <Icon name="sliders" />
          {activeCount > 0 && <span className="absolute right-1 top-2 h-2 w-2 rounded-full bg-z-accent" aria-hidden />}
        </button>
      </div>

      <p className="px-gutter pb-4 text-[13px] text-taupe" aria-live="polite">{visible.length} {visible.length === 1 ? "piece" : "pieces"}</p>
      {visible.length ? <ProductGrid products={visible} /> : (
        <div><EmptyState title="Nothing matches" body="Try removing a filter to see more of the collection." />
          <div className="px-gutter"><button className="btn-outline" onClick={() => setFilters(DEFAULT_FILTERS)}>Clear all filters</button></div></div>
      )}
      <FilterSheet open={open} onClose={() => setOpen(false)} state={filters} onChange={setFilters} colourOptions={colourOptions} resultCount={visible.length} />
    </>
  );
}
