"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart, useWishlist } from "./Providers";
import { Icon } from "./Icons";
import { ProductImage } from "./ProductImage";
import { Price } from "./Price";
import { EmptyState } from "./States";

/** Screen 9 — Saved (wishlist in localStorage, in-memory fallback). */
export function SavedClient() {
  const { items, ready, persistent, remove } = useWishlist();
  const { add } = useCart();
  const [pending, setPending] = useState<number | null>(null);
  const [moved, setMoved] = useState<Record<number, "ok" | "err">>({});

  if (!ready) return <div className="grid grid-cols-2 gap-3 px-gutter" aria-busy="true">{[0, 1].map((i) => <div key={i} className="aspect-[5/7] animate-pulse rounded-[20px] bg-stone" />)}</div>;
  if (items.length === 0) return <EmptyState title="Nothing saved yet" body="Tap the heart on a piece to keep it here." href="/shop" cta="Browse the shop" />;

  async function moveToBag(id: number) {
    setPending(id);
    const ok = await add(id, 1);
    setPending(null);
    setMoved((m) => ({ ...m, [id]: ok ? "ok" : "err" }));
    if (ok) remove(id);
  }

  return (
    <>
      {!persistent && <p role="status" className="mx-gutter mb-4 border border-hairline px-3 py-2 text-[13px] text-taupe">Saving is unavailable in this browser, so your list will clear when you close the page.</p>}
      <ul className="grid grid-cols-2 gap-x-1.5 gap-y-6 px-gutter md:grid-cols-3 md:gap-x-2.5 lg:grid-cols-4">
        {items.map((i) => (
          <li key={i.id} className="relative">
            <Link href={`/product/${i.slug}`} className="block">
              <div className="aspect-[5/7] overflow-hidden rounded-[20px] md:aspect-[3/4]"><ProductImage image={i.image ? { id: i.id, src: i.image.src, thumbnail: i.image.src, alt: i.image.alt } : null} name={i.name} sizes="45vw" /></div>
              <h2 className="mt-3 font-sans text-[13px] font-medium leading-[1.2] tracking-[-0.03em]">{i.name}</h2>
              <p className="mt-[3px] text-[13px] tracking-[-0.03em]"><Price amount={i.price} max={i.priceMax} className="!text-z-accent" /></p>
            </Link>
            <button type="button" onClick={() => remove(i.id)} aria-label={`Remove ${i.name} from saved`} className="absolute right-1 top-1 flex min-h-touch min-w-touch items-center justify-center"><Icon name="close" width={18} height={18} /></button>
            {i.type === "variable" || i.price === 0 ? (
              <Link href={`/product/${i.slug}`} className="btn-outline mt-3 !min-h-touch !px-2 !text-[13px] !tracking-normal">Choose options</Link>
            ) : (
              <button type="button" disabled={pending === i.id} onClick={() => void moveToBag(i.id)} className="btn-ink mt-3 !min-h-touch !px-2 !text-[13px] !tracking-normal">Move to bag</button>
            )}
            {moved[i.id] === "err" && <p role="alert" className="mt-1 text-[12px] text-error">Couldn’t add. Try again.</p>}
          </li>
        ))}
      </ul>
    </>
  );
}
