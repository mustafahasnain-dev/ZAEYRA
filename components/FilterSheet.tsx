"use client";

import { useEffect, useState } from "react";
import type { Product } from "@/lib/woo/types";
import { swatchFor } from "@/lib/site";
import { applyFilters } from "./CategoryBrowser";
import { Dim, Overlay } from "./Overlay";
import { CLOSE } from "./BagDrawer";
import { Icon } from "./Icons";

export type SortKey = "featured" | "newest" | "oldest" | "az" | "za" | "price-asc" | "price-desc";
export interface FilterState { sort: SortKey; colours: string[]; stock: "in" | "out" | null }
export const DEFAULT_FILTERS: FilterState = { sort: "featured", colours: [], stock: null };

const SORTS: [SortKey, string][] = [
  ["featured", "Most relevant"], ["az", "Alphabetically, A–Z"], ["za", "Alphabetically, Z–A"],
  ["price-asc", "Price, low to high"], ["price-desc", "Price, high to low"], ["oldest", "Date, old to new"], ["newest", "Date, new to old"],
];

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return <fieldset className="mb-7"><legend className="mb-3 w-full border-b border-z-ink/40 pb-1.5 text-[14px]">{title}</legend><div className="flex flex-wrap gap-2">{children}</div></fieldset>;
}
function Choice({ on, disabled, onClick, children }: { on: boolean; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" aria-pressed={on} disabled={disabled} onClick={onClick} className={`flex min-h-[36px] items-center gap-2 rounded-full px-3.5 text-[12px] font-medium transition-colors disabled:opacity-35 lg:min-h-[28px] ${on ? "bg-z-accent text-white" : "bg-z-ink/[.06] hover:bg-z-ink/10"}`}>{children}</button>;
}

/** Filter panel from the right. Choices take effect when Apply is pressed. */
export function FilterSheet({ open, onClose, state, onApply, products }: { open: boolean; onClose: () => void; state: FilterState; onApply: (s: FilterState) => void; products: Product[] }) {
  const [draft, setDraft] = useState(state);
  useEffect(() => { if (open) setDraft(state); }, [open, state]);
  const colours = [...new Set(products.flatMap((p) => p.colours))].sort();
  const count = applyFilters(products, draft).length;
  const flip = (c: string) => setDraft((d) => ({ ...d, colours: d.colours.includes(c) ? d.colours.filter((x) => x !== c) : [...d.colours, c] }));

  return (
    <Overlay open={open} label="Filter" onClose={onClose}>
      <Dim onClose={onClose} label="Close filters" />
      <div className="ov-right absolute inset-y-0 right-0 flex w-[min(405px,90vw)] flex-col bg-z-bg p-5 text-z-ink">
        <div className="mb-7 flex items-start justify-between border-b border-z-ink/40 pb-3">
          <div><h2 className="font-sans text-[14px]">Filter</h2><p aria-live="polite" className="mt-1 text-[12px] text-z-muted">{count} {count === 1 ? "product" : "products"}</p></div>
          <button type="button" data-autofocus aria-label="Close filters" onClick={onClose} className={CLOSE}><Icon name="close" width={16} height={16} /></button>
        </div>
        <div className="no-bar min-h-0 flex-1 overflow-y-auto">
          <Group title="Availability">
            <Choice on={draft.stock === "in"} disabled={!products.some((p) => p.inStock)} onClick={() => setDraft((d) => ({ ...d, stock: d.stock === "in" ? null : "in" }))}>In stock</Choice>
            <Choice on={draft.stock === "out"} disabled={products.every((p) => p.inStock)} onClick={() => setDraft((d) => ({ ...d, stock: d.stock === "out" ? null : "out" }))}>Out of stock</Choice>
          </Group>
          {colours.length > 0 && <Group title="Colour">{colours.map((c) => <Choice key={c} on={draft.colours.includes(c)} onClick={() => flip(c)}><span aria-hidden className="h-3 w-3 rounded-full ring-1 ring-white/50" style={{ background: swatchFor(c) }} />{c}</Choice>)}</Group>}
          <Group title="Sort by">{SORTS.map(([k, l]) => <Choice key={k} on={draft.sort === k} onClick={() => setDraft((d) => ({ ...d, sort: k }))}>{l}</Choice>)}</Group>
        </div>
        <div className="flex gap-3.5 border-t border-z-ink/40 pb-[env(safe-area-inset-bottom)] pt-3">
          <button type="button" onClick={() => { onApply(DEFAULT_FILTERS); onClose(); }} className="h-11 flex-[2] rounded-full border border-z-ink/60 text-[13px] font-medium lg:h-8">Remove all</button>
          <button type="button" onClick={() => { onApply(draft); onClose(); }} className="pill h-11 flex-[3] text-[13px] lg:h-8">Apply</button>
        </div>
      </div>
    </Overlay>
  );
}
