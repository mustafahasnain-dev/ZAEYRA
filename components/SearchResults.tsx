"use client";

import Link from "next/link";
import { ProductImage } from "./ProductImage";
import { Price } from "./Price";
import { useSearch } from "./useSearch";

/** Compact results used by the header search and the phone search sheet. */
export function SearchResults({ q, onPick }: { q: string; onPick: () => void }) {
  const { results, status } = useSearch(q);
  if (q.trim().length < 2) return null;
  return (
    <div aria-live="polite" className="p-2.5 text-[13px]">
      {status === "error" && <p className="p-3 text-error">Search is unavailable right now.</p>}
      {status !== "error" && !results && <p className="p-3 text-z-muted">Searching…</p>}
      {results?.length === 0 && <p className="p-3 text-z-muted">Nothing matched “{q.trim()}”.</p>}
      <ul>
        {results?.slice(0, 6).map((p) => (
          <li key={p.id}>
            <Link href={`/product/${p.slug}`} onClick={onPick} className="flex items-center gap-3 rounded-xl p-1.5 hover:bg-z-ink/5">
              <span className="block h-14 w-11 flex-none overflow-hidden rounded-[8px]"><ProductImage image={p.image} name={p.name} sizes="44px" /></span>
              <span className="min-w-0"><span className="block truncate font-medium text-z-ink">{p.name}</span><Price amount={p.price} max={p.priceMax} className="text-z-accent" /></span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
