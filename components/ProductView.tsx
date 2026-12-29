"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Product, ProductDetail } from "@/lib/woo/types";
import { cleanNotes, factsFrom, formatPKR } from "@/lib/format";
import { SITE } from "@/lib/site";
import { ProductGallery } from "./ProductGallery";
import { ProductImage } from "./ProductImage";
import { HeartButton } from "./HeartButton";
import { Icon } from "./Icons";
import { OptionPicker } from "./OptionPicker";
import { Price } from "./Price";
import { Chips } from "./QuickAdd";
import { SizeGuide } from "./SizeGuide";
import { useCart } from "./Providers";
import { isColour, useVariant } from "./useVariant";

function Accordions({ product, className = "" }: { product: ProductDetail; className?: string }) {
  const facts = factsFrom(product.description);
  const items = [
    { title: "Details and description", body: facts.length ? <ul className="list-disc space-y-1 pl-5">{facts.map((f) => <li key={f}>{f}</li>)}</ul> : <p>Contact us if you would like measurements before you order.</p> },
    { title: "Delivery", body: <p>Cash on delivery nationwide. Delivery is {formatPKR(SITE.deliveryFee)}, or free over {formatPKR(SITE.freeDeliveryOver)}.</p> },
    { title: "Returns and care", body: <p>Exchange within 14 days if unused and in original packaging. Keep away from prolonged water and wipe with a soft dry cloth.</p> },
  ];
  return (
    <div className={className}>
      {items.map((i) => (
        <details key={i.title} name={`info${className ? "-m" : ""}`} className="acc group/a">
          <summary className="flex min-h-[42px] cursor-pointer list-none items-center justify-between text-[14px] tracking-[-0.03em] lg:text-[17px] [&::-webkit-details-marker]:hidden">{i.title}<Icon name="plus" width={18} height={18} strokeWidth={1.2} className="transition-transform duration-300 group-open/a:rotate-45 lg:hidden" /></summary>
          <div className="pb-4 text-[13px] leading-[1.6]">{i.body}</div>
        </details>
      ))}
    </div>
  );
}

/** Product page: facts on the left, a tall photo in the middle, choices and the bag button on the right. Stacks on phones. */
export function ProductView({ product, more }: { product: ProductDetail; more: Product[] }) {
  const { add, setBagOpen, cart } = useCart();
  const v = useVariant(product);
  const [qty, setQty] = useState(1);
  const [failed, setFailed] = useState(false);
  const facts = factsFrom(product.description);
  const size = product.options.find((o) => !isColour(o.name));
  const inBag = cart?.items.filter((l) => l.slug === product.slug).reduce((n, l) => n + l.quantity, 0) ?? 0;

  // The default colour’s photo goes first, so the page opens on it.
  const images = useMemo(() => {
    const colour = product.options.find((o) => isColour(o.name));
    const first = colour && product.variations.find((x) => x.image && x.values[colour.name] === colour.terms[0]?.slug)?.image?.id;
    return first ? [...product.images].sort((a, b) => Number(b.id === first) - Number(a.id === first)) : product.images;
  }, [product]);

  // On phones a small bar takes over once the main button has scrolled away.
  const button = useRef<HTMLButtonElement>(null);
  const [bar, setBar] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setBar(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(button.current!);
    return () => io.disconnect();
  }, []);

  async function addToBag() {
    if (!v.targetId || !v.purchasable) return;
    setFailed(false);
    const done = add(v.targetId, qty, { name: product.name, slug: product.slug, unitPrice: v.price, image: v.image, meta: v.meta });
    setBagOpen(true);
    if (!(await done)) setFailed(true);
  }

  const rows = [["Category", product.categories[0]?.name], ["Colour", product.colours.join(", ")], ["Availability", product.inStock ? "In stock" : "Sold out"]].filter(([, b]) => b);
  const title = <h1 className="font-sans text-[20px] tracking-[-0.05em] text-z-accent lg:text-[24px]">{product.name}</h1>;
  const step = "flex h-full w-10 items-center justify-center disabled:opacity-40";
  const close = product.images[1] ?? product.image;

  return (
    <>
      <div className="grid gap-4 px-2 lg:min-h-[max(620px,calc(100vh-140px))] lg:grid-cols-[minmax(0,1fr)_35.4%_minmax(0,1fr)] lg:gap-7 lg:px-9">
        {/* Left, desktop */}
        <div className="flex flex-col max-lg:hidden">
          <Chips facts={facts} />
          <div className="mt-2 flex items-center justify-between">{title}<HeartButton product={product} className="!text-z-accent" /></div>
          <dl className="mt-1.5 space-y-2 text-[14px] tracking-[-0.03em]">{rows.map(([a, b]) => <div key={a} className="flex"><dt className="w-[126px] flex-none">{a}</dt><dd>{b}</dd></div>)}</dl>
          <div className="mt-4 flex justify-between gap-7">
            <p className="max-w-[350px] text-[12.5px] leading-[1.35] tracking-[-0.01em]">{cleanNotes(product.shortDescription)}</p>
            {close && <div className="relative h-[clamp(200px,30vh,305px)] w-[clamp(120px,9.2vw,175px)] flex-none overflow-hidden rounded-[10px] bg-stone"><Image src={close.src} alt={`${product.name}, close view of the leather`} fill sizes="400px" className={`z-kb object-cover ${product.images[1] ? "" : "origin-[50%_60%] [scale:1.9]"}`} /></div>}
          </div>
          <Accordions product={product} className="mt-auto pt-6" />
        </div>

        {/* Photo */}
        <div className="aspect-[302/455] lg:aspect-auto lg:h-full">
          <ProductGallery images={images} name={product.name} focusId={v.image?.id}><Chips facts={facts} className="pointer-events-none absolute bottom-3 right-3 z-[2] justify-end lg:hidden" /></ProductGallery>
        </div>

        {/* Right on desktop, below the photo on phones */}
        <div className="flex flex-col px-2 lg:px-0">
          <div className="lg:hidden">
            <div className="flex items-center gap-1">{title}<HeartButton product={product} className="!text-z-accent" /></div>
            <p className="text-[17px] tracking-[-0.03em]"><Price amount={v.price} max={v.priceMax} /></p>
            <p className="mt-3 text-[13px] leading-[1.4]">{cleanNotes(product.shortDescription)}</p>
          </div>
          {size && <div className="mt-3 flex justify-end lg:mt-0"><SizeGuide option={size} /></div>}
          <OptionPicker product={product} v={v} />
          <div className="mt-4 lg:mt-5">
            <p className="text-[13px]">Quantity{inBag > 0 && ` (${inBag} in bag)`}</p>
            <div role="group" aria-label="Quantity" className="glass mt-2 inline-flex h-[42px] items-center rounded-full text-[13px]">
              <button type="button" aria-label="Decrease quantity" disabled={qty <= 1} onClick={() => setQty(qty - 1)} className={step}><Icon name="minus" width={13} height={13} /></button>
              <output aria-live="polite" className="min-w-5 text-center tabular-nums">{qty}</output>
              <button type="button" aria-label="Increase quantity" disabled={qty >= 10} onClick={() => setQty(qty + 1)} className={step}><Icon name="plus" width={13} height={13} /></button>
            </div>
          </div>
          <p className="mt-5 text-[17px] tracking-[-0.03em] max-lg:hidden"><Price amount={v.price} max={v.priceMax} /></p>

          {/* DOM order suits desktop; on phones the button comes before the other pieces, as in the design. */}
          <div className="mt-4 flex flex-col lg:mt-auto lg:pt-6">
            {more.length > 0 && <div className="order-2 mt-5 lg:order-none lg:mb-4 lg:mt-0"><p className="mb-2 text-[13px]">More styles</p><ul className="flex gap-1.5">{more.slice(0, 3).map((m) => <li key={m.id}><Link href={`/product/${m.slug}`} aria-label={m.name} className="block h-[122px] w-[86px] overflow-hidden rounded-xl transition-opacity hover:opacity-80"><ProductImage image={m.image} name={m.name} sizes="86px" /></Link></li>)}</ul></div>}
            <button ref={button} type="button" disabled={!v.purchasable} onClick={() => void addToBag()} className="pill h-[50px] w-full text-[14px] !tracking-[0.04em]">{v.label}</button>
            <p className="mt-2.5 flex items-center justify-center gap-2 text-[12px]"><Icon name="truck" width={17} height={17} />Free delivery over {formatPKR(SITE.freeDeliveryOver)}</p>
            {failed && <p role="alert" className="mt-2 text-center text-[13px] text-error">We couldn’t add this to your bag. Please try again.</p>}
          </div>
          <Accordions product={product} className="mt-5 lg:hidden" />
        </div>
      </div>

      <div inert={!bar} className={`fixed inset-x-4 bottom-[calc(max(16px,env(safe-area-inset-bottom))+64px)] z-30 mx-auto flex max-w-[420px] items-center gap-3 rounded-[20px] bg-white p-2 text-z-ink shadow-[0_6px_24px_rgba(15,11,8,.18)] transition-[opacity,transform] duration-300 lg:hidden ${bar ? "" : "translate-y-6 opacity-0"}`}>
        <span className="block h-14 w-11 flex-none overflow-hidden rounded-xl"><ProductImage image={v.image} name={product.name} sizes="44px" /></span>
        <p className="min-w-0 flex-1 text-[12px]"><span className="block truncate">{product.name}</span><Price amount={v.price} max={v.priceMax} className="text-[14px] !text-z-accent" /></p>
        <button type="button" disabled={!v.purchasable} onClick={() => void addToBag()} className="pill h-11 flex-none px-5 text-[13px]">{v.label}</button>
      </div>
    </>
  );
}
