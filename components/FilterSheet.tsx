"use client";

import { useEffect, useRef } from "react";
import { Icon } from "./Icons";
import { swatchFor } from "@/lib/site";

export type SortKey = "featured" | "newest" | "price-asc" | "price-desc";
export interface FilterState { sort: SortKey; colours: string[]; inStockOnly: boolean; }
export const DEFAULT_FILTERS: FilterState = { sort: "featured", colours: [], inStockOnly: false };

const SORTS: { key: SortKey; label: string }[] = [
  { key: "featured", label: "Featured" },
  { key: "newest", label: "Newest" },
  { key: "price-asc", label: "Price, low to high" },
  { key: "price-desc", label: "Price, high to low" },
];

/** Screen 12 — Sort and filter bottom sheet. */
export function FilterSheet({ open, onClose, state, onChange, colourOptions, resultCount }: {
  open: boolean; onClose: () => void; state: FilterState; onChange: (s: FilterState) => void; colourOptions: string[]; resultCount: number;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, onClose]);
  if (!open) return null;

  const toggleColour = (c: string) => onChange({ ...state, colours: state.colours.includes(c) ? state.colours.filter((x) => x !== c) : [...state.colours, c] });
  const dirty = state.sort !== "featured" || state.colours.length > 0 || state.inStockOnly;

  return (
    <div className="fixed inset-0 z-50">
      <button aria-label="Close filters" tabIndex={-1} onClick={onClose} className="absolute inset-0 bg-ink/40" />
      <div role="dialog" aria-modal="true" aria-labelledby="filter-title" className="absolute inset-x-0 bottom-0 mx-auto max-h-[88dvh] max-w-[430px] overflow-y-auto bg-ivory md:inset-x-auto md:right-0 md:top-0 md:mx-0 md:h-full md:max-h-none md:w-[420px] md:max-w-none">
        <div className="sticky top-0 flex items-center justify-between border-b border-hairline bg-ivory pl-gutter pr-2">
          <h2 id="filter-title" className="text-[26px]">Sort &amp; filter</h2>
          <button ref={closeRef} type="button" aria-label="Close" onClick={onClose} className="flex min-h-touch min-w-touch items-center justify-center"><Icon name="close" /></button>
        </div>

        <div className="space-y-8 px-gutter py-6">
          <fieldset>
            <legend className="text-[12px] uppercase tracking-[0.16em] text-taupe">Sort by</legend>
            <div className="mt-2">
              {SORTS.map((s) => (
                <label key={s.key} className="flex min-h-touch cursor-pointer items-center justify-between border-b border-hairline">
                  <span>{s.label}</span>
                  <input type="radio" name="sort" checked={state.sort === s.key} onChange={() => onChange({ ...state, sort: s.key })} className="h-4 w-4 accent-z-accent" />
                </label>
              ))}
            </div>
          </fieldset>

          {colourOptions.length > 0 && (
            <fieldset>
              <legend className="text-[12px] uppercase tracking-[0.16em] text-taupe">Colour</legend>
              <div className="mt-2">
                {colourOptions.map((c) => (
                  <label key={c} className="flex min-h-touch cursor-pointer items-center justify-between border-b border-hairline">
                    <span className="flex items-center gap-3"><span className="h-4 w-4 rounded-full border border-hairline" style={{ background: swatchFor(c) }} aria-hidden />{c}</span>
                    <input type="checkbox" checked={state.colours.includes(c)} onChange={() => toggleColour(c)} className="h-4 w-4 accent-z-accent" />
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <label className="flex min-h-touch cursor-pointer items-center justify-between border-y border-hairline">
            <span>In stock only</span>
            <input type="checkbox" checked={state.inStockOnly} onChange={(e) => onChange({ ...state, inStockOnly: e.target.checked })} className="h-4 w-4 accent-z-accent" />
          </label>
        </div>

        <div className="sticky bottom-0 grid grid-cols-[auto_1fr] gap-3 border-t border-hairline bg-ivory px-gutter py-3">
          <button type="button" disabled={!dirty} onClick={() => onChange(DEFAULT_FILTERS)} className="btn-outline w-auto">Clear all</button>
          <button type="button" onClick={onClose} className="btn-primary">Show {resultCount} {resultCount === 1 ? "result" : "results"}</button>
        </div>
      </div>
    </div>
  );
}
