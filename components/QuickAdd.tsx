"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Product, ProductDetail } from "@/lib/woo/types";
import { factsFrom } from "@/lib/format";
import { useCart, useUi } from "./Providers";
import { Dim, Overlay } from "./Overlay";
import { CLOSE } from "./BagDrawer";
import { Icon } from "./Icons";
import { OptionPicker } from "./OptionPicker";
import { Price } from "./Price";
import { ProductImage } from "./ProductImage";
import { useVariant } from "./useVariant";

export const Chips = ({ facts, className = "" }: { facts: string[]; className?: string }) => (
  <ul className={`flex flex-wrap gap-2 ${className}`}>{facts.filter((f) => f.length <= 30).slice(0, 3).map((f) => <li key={f} className="glass rounded-full px-3 py-[5px] text-[11px] font-semibold leading-[15px]">{f}</li>)}</ul>
);

function Body({ product, more, onClose }: { product: ProductDetail; more: Product[]; onClose: () => void }) {
  const { add, setBagOpen } = useCart();
  const v = useVariant(product);
  function submit() {
    if (!v.targetId || !v.purchasable) return;
    void add(v.targetId, 1, { name: product.name, slug: product.slug, unitPrice: v.price, image: v.image, meta: v.meta });
    onClose();
    setBagOpen(true);
  }
  return (
    <>
      <div className="h-[170px] w-[128px] overflow-hidden rounded-xl"><ProductImage key={v.image?.id} image={v.image} name={product.name} sizes="128px" /></div>
      <Chips facts={factsFrom(product.description)} className="mt-3" />
      <div className="mt-3 flex justify-between gap-4"><Link href={`/product/${product.slug}`} className="text-[15px] font-semibold tracking-[-0.03em] text-z-accent">{product.name}</Link><Price amount={v.price} max={v.priceMax} className="text-[14px]" /></div>
      <OptionPicker product={product} v={v} />
      {more.length > 0 && <><p className="mt-4 text-[12px] font-medium text-z-accent">More styles</p><ul className="mt-2 grid grid-cols-5 gap-1.5">{more.map((m) => <li key={m.id}><Link href={`/product/${m.slug}`} aria-label={m.name} className="block aspect-[3/4] overflow-hidden rounded-xl"><ProductImage image={m.image} name={m.name} sizes="80px" /></Link></li>)}</ul></>}
      <button type="button" disabled={!v.purchasable} onClick={submit} className="pill mt-4 h-[46px] w-full !rounded-[10px] text-[14px]">{v.label}</button>
    </>
  );
}

/** Small panel for choosing options without leaving the page: bottom right on desktop, bottom of the screen on phones. */
export function QuickAdd() {
  const { quick, setQuick } = useUi();
  const [data, setData] = useState<{ slug: string; product: ProductDetail; more: Product[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const last = useRef<Product | null>(null);
  if (quick) last.current = quick; // keeps the content in place while the panel leaves
  const p = quick ?? last.current;
  const slug = quick?.slug;
  useEffect(() => {
    if (!slug) return;
    let live = true;
    setFailed(false);
    fetch(`/api/product?slug=${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then((d) => { if (live) setData({ slug, ...d }); })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [slug]);
  const close = () => setQuick(null);
  return (
    <Overlay open={!!quick} label={p ? `Choose options for ${p.name}` : "Choose options"} onClose={close}>
      <Dim onClose={close} label="Close" />
      {p && (
        <div className="ov-pop no-bar absolute inset-x-3 bottom-3 max-h-[88dvh] overflow-y-auto rounded-[20px] bg-z-bg p-3.5 text-z-ink shadow-[0_12px_40px_rgba(15,11,8,.3)] sm:left-auto sm:w-[410px]">
          <button type="button" data-autofocus aria-label="Close" onClick={close} className={`${CLOSE} absolute right-3 top-3`}><Icon name="close" width={16} height={16} /></button>
          {data?.slug === p.slug ? <Body key={p.id} product={data.product} more={data.more} onClose={close} /> : (
            <>
              <div className="h-[170px] w-[128px] overflow-hidden rounded-xl"><ProductImage image={p.image} name={p.name} sizes="128px" /></div>
              <p className="mt-3 text-[15px] font-semibold text-z-accent">{p.name}</p>
              {failed ? <p role="alert" className="py-6 text-[14px] text-error">Options couldn’t be loaded. <Link href={`/product/${p.slug}`} className="underline">Open the piece</Link></p> : <div aria-busy="true" aria-label="Loading options" className="mt-4 h-[150px] animate-pulse rounded-xl bg-z-alt" />}
            </>
          )}
        </div>
      )}
    </Overlay>
  );
}
