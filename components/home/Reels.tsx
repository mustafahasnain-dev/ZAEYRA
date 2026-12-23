"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/lib/woo/types";
import { useCart } from "../Providers";
import { Icon } from "../Icons";
import { Overlay } from "../Overlay";
import { Price } from "../Price";

export interface ReelItem { title: string; video: string | null; poster: string | null; product: Product }

const COVERS = ["from-z-tb1 to-z-tb2", "from-z-ta2 to-z-tb1", "from-z-tb2 to-z-dark", "from-z-ta1 to-z-tb2", "from-z-tb1 to-z-dark"];

export function Reels({ reels }: { reels: ReelItem[] }) {
  const { add, setBagOpen } = useCart();
  const [open, setOpen] = useState(-1);
  const [adding, setAdding] = useState(false);
  const [failed, setFailed] = useState(false);
  const cur = reels[open];
  const go = (i: number) => { setFailed(false); setOpen(i); };
  const step = (d: number) => go((open + d + reels.length) % reels.length);
  const canAdd = !!cur && cur.product.type === "simple" && cur.product.price > 0 && cur.product.inStock;

  async function addToBag() {
    setAdding(true); setFailed(false);
    const ok = await add(cur.product.id, 1);
    setAdding(false);
    if (ok) { setOpen(-1); setBagOpen(true); } else setFailed(true);
  }

  return (
    <>
      <ul className="z-snap gap-3 scroll-px-6 px-6 lg:grid lg:grid-cols-5 lg:gap-5 lg:overflow-visible lg:px-0">
        {reels.map((r, i) => (
          <li key={i} className="w-[200px] flex-none snap-start lg:w-auto">
            <button type="button" aria-label={`Watch reel: ${r.title}`} onClick={() => go(i)} className="z-tile relative block aspect-[9/16] w-full overflow-hidden text-left text-[#f3eee6]">
              <span className={`z-im absolute inset-0 bg-gradient-to-b ${COVERS[i % 5]}`}>{r.poster && <Image src={r.poster} alt="" fill sizes="(min-width: 1024px) 250px, 200px" className="object-cover" />}</span>
              <span className="absolute left-1/2 top-1/2 flex h-[52px] w-[52px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#f3eee6] bg-[#0f0b08]/45 lg:h-14 lg:w-14">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M8 5l11 7-11 7z" /></svg>
              </span>
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0f0b08]/90 to-transparent px-3.5 pb-3.5 pt-[60px] lg:px-4 lg:pb-4">
                <span className="block text-[14px] leading-[1.3] lg:text-[15px]">{r.title}</span>
                <span className="mt-1.5 block text-[12px] uppercase tracking-[0.12em] text-[#e3c9a4]">{r.product.name} <span className="z-arr">→</span></span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {cur && (
        <Overlay label={cur.title} onClose={() => setOpen(-1)} className="flex items-center justify-center">
          <button type="button" aria-label="Close reel" tabIndex={-1} onClick={() => setOpen(-1)} className="absolute inset-0 bg-[#0f0b08]/80" />
          <div className="relative flex h-full w-full flex-col bg-[#0f0b08] text-[#f3eee6] md:grid md:h-[min(700px,90dvh)] md:w-[min(900px,92vw)] md:grid-cols-[394px_1fr] md:bg-z-bg md:text-z-ink">
            <div className="relative min-h-0 flex-1 bg-gradient-to-b from-z-tb1 to-[#0f0b08]">
              {cur.video
                ? <video key={cur.video} src={cur.video} poster={cur.poster ?? undefined} controls autoPlay muted playsInline className="absolute inset-0 h-full w-full object-cover" />
                : <p className="flex h-full items-center justify-center px-6 text-center text-[12px] uppercase tracking-[0.12em] text-[#b9a58d]">Reel video plays here (9:16)</p>}
              <button type="button" aria-label="Previous reel" onClick={() => step(-1)} className="absolute left-1 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center md:hidden"><Icon name="back" width={24} height={24} /></button>
              <button type="button" aria-label="Next reel" onClick={() => step(1)} className="absolute right-1 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center md:hidden"><Icon name="back" width={24} height={24} className="rotate-180" /></button>
            </div>
            <div className="flex-none bg-z-dark px-6 py-[18px] md:flex md:flex-col md:bg-transparent md:p-10">
              <button type="button" data-autofocus aria-label="Close reel" onClick={() => setOpen(-1)} className="absolute right-2 top-1 flex h-12 w-12 items-center justify-center md:right-3 md:top-3"><Icon name="close" width={24} height={24} /></button>
              <p className="text-[12px] uppercase tracking-[0.2em] text-[#e3c9a4] md:text-z-accent">{cur.title}</p>
              <div className="mb-3.5 mt-1.5 flex items-baseline justify-between gap-4 md:mb-7 md:mt-4 md:block">
                <p className="font-serif text-[24px] md:mb-4 md:text-[44px] md:leading-[1.1]">{cur.product.name}</p>
                <p className="flex-none text-[15px] md:text-[18px]"><Price amount={cur.product.price} max={cur.product.priceMax} /></p>
              </div>
              {canAdd
                ? <button type="button" disabled={adding} onClick={() => void addToBag()} className="z-btn h-[52px] w-full bg-z-bg font-medium text-z-dark disabled:opacity-60 md:h-14 md:bg-z-dark md:text-z-bg">{adding ? "Adding…" : "Add to bag"}</button>
                : <Link href={`/product/${cur.product.slug}`} className="z-btn h-[52px] w-full bg-z-bg font-medium text-z-dark md:h-14 md:bg-z-dark md:text-z-bg">Choose options</Link>}
              {failed && <p role="alert" className="mt-2 text-[14px]">Couldn’t add this. Please try again.</p>}
              <Link href={`/product/${cur.product.slug}`} className="z-nl mt-3 w-fit !hidden text-[14px] text-z-muted md:!flex">View full product →</Link>
              <div className="mt-auto hidden gap-3 md:flex">
                <button type="button" aria-label="Previous reel" onClick={() => step(-1)} className="flex h-12 w-12 items-center justify-center border border-z-line"><Icon name="back" /></button>
                <button type="button" aria-label="Next reel" onClick={() => step(1)} className="flex h-12 w-12 items-center justify-center border border-z-line"><Icon name="back" className="rotate-180" /></button>
              </div>
            </div>
          </div>
        </Overlay>
      )}
    </>
  );
}
