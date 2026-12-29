"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Product } from "@/lib/woo/types";
import { useCart, useUi } from "./Providers";
import { HeartButton } from "./HeartButton";
import { Icon } from "./Icons";
import { Reveal } from "./Motion";
import { PreloadLink } from "./PreloadLink";
import { Price } from "./Price";
import { ImagePlaceholder } from "./ProductImage";

const CARD_SIZES = "(max-width: 749px) 50vw, 25vw";

/** Product tile: photos cross-fade by dot, arrow or swipe; the bag button adds the piece or asks for its options. */
export function ProductCard({ product, priority = false, order = 0, className = "", veil = false }: { product: Product; priority?: boolean; order?: number; className?: string; veil?: boolean }) {
  const { add, setBagOpen } = useCart();
  const { setQuick } = useUi();
  const [i, setI] = useState(0);
  const touch = useRef<number | null>(null);
  const photos = product.images.slice(0, 5);
  const many = photos.length > 1;
  // Only the first photo loads with the page; the rest wait until the shopper touches, hovers or tabs to the card.
  const [awake, setAwake] = useState(false);
  const wake = () => setAwake(true);
  const step = (d: number) => { wake(); setI((n) => (n + d + photos.length) % photos.length); };
  const href = `/product/${product.slug}`;
  const direct = product.type === "simple" && product.inStock && product.price > 0;

  function bag() {
    if (!direct) return setQuick(product);
    void add(product.id, 1, { name: product.name, slug: product.slug, unitPrice: product.price, image: product.image, meta: [] });
    setBagOpen(true);
  }
  const arrow = "show-hover round absolute top-1/2 z-[3] h-8 w-8 -translate-y-1/2 bg-white/50 text-z-ink backdrop-blur-md hover:bg-white max-lg:hidden";

  return (
    <Reveal as="li" order={order} className={`veil-host relative ${className}`}>
      <div className="relative" onPointerEnter={wake} onPointerDown={wake} onFocus={wake}>
        <div className={`${veil ? "veil" : ""} relative aspect-[5/7] overflow-hidden rounded-[20px] bg-stone md:aspect-[3/4]`}
          onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - (touch.current ?? 0); if (many && Math.abs(d) > 30) setI((n) => Math.max(0, Math.min(photos.length - 1, n + (d < 0 ? 1 : -1)))); }}>
          {photos.length === 0 && <ImagePlaceholder />}
          {(awake ? photos : photos.slice(0, 1)).map((im, n) => <Image key={im.id} src={im.src} alt={n === 0 ? im.alt || product.name : ""} fill priority={priority && n === 0} sizes={CARD_SIZES} className={`object-cover transition-opacity duration-[250ms] ${n === i ? "opacity-100" : "opacity-0"}`} />)}
          <PreloadLink href={href} photos={photos.slice(0, 2).map((p) => p.src)} aria-label={product.name} className="absolute inset-0 z-[2]" />
        </div>
        {(product.isNew || !product.inStock) && <span className="glass pointer-events-none absolute left-3 top-3 z-[2] rounded-full px-3 py-1.5 text-[10px] font-medium leading-none">{product.inStock ? "New in" : "Sold out"}</span>}
        <HeartButton product={product} className="absolute right-1 top-1 z-[3] !text-z-accent transition-transform hover:scale-105" />
        {many && (
          <>
            <button type="button" aria-label={`Previous photo of ${product.name}`} onClick={() => step(-1)} className={`${arrow} left-3`}><Icon name="back" width={15} height={15} /></button>
            <button type="button" aria-label={`Next photo of ${product.name}`} onClick={() => step(1)} className={`${arrow} right-3`}><Icon name="back" width={15} height={15} className="rotate-180" /></button>
            <div aria-hidden className="absolute inset-x-0 bottom-3 z-[3] flex justify-center">
              {photos.map((im, n) => <span key={im.id} onClick={() => { wake(); setI(n); }} className="cursor-pointer p-[2.5px]"><span className={`block h-1.5 w-1.5 rounded-full shadow-[0_0_2px_rgba(0,0,0,.4)] transition-transform ${n === i ? "scale-125 bg-white" : "bg-white/60"}`} /></span>)}
            </div>
          </>
        )}
      </div>
      <div className="mt-3 flex items-start justify-between gap-2 px-1 md:px-0">
        <div className="min-w-0">
          <h3 className="font-sans text-[13px] font-medium leading-[1.2] tracking-[-0.03em]"><PreloadLink href={href} photos={[photos[0]?.src]}>{product.name}</PreloadLink></h3>
          <p className="mt-[3px] text-[13px] leading-[1.2] tracking-[-0.03em] text-z-accent"><Price amount={product.price} max={product.priceMax} className="!text-z-accent" /></p>
        </div>
        <button type="button" onClick={bag} aria-label={direct ? `Add ${product.name} to bag` : `Choose options for ${product.name}`} className="glass round relative h-[30px] w-[30px] after:absolute after:-inset-[7px]"><Icon name="bag" width={15} height={15} /></button>
      </div>
    </Reveal>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-1.5 gap-y-4 px-4 md:grid-cols-3 md:gap-x-2.5 lg:grid-cols-4 lg:px-7">
      {products.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 4} order={i % 4} />)}
    </ul>
  );
}
