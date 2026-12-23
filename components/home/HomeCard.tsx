"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { ProductDetail } from "@/lib/woo/types";
import { swatchFor } from "@/lib/site";
import { useCart, useWishlist } from "../Providers";
import { toSaved } from "../HeartButton";
import { Icon } from "../Icons";
import { Price } from "../Price";
import { ImagePlaceholder } from "../ProductImage";
import { PhotoPreview } from "../PhotoPreview";
import { PreloadLink } from "../PreloadLink";
import { Stars } from "./Parts";

/** "New in" card: swipe (phone) or hover (desktop) for the second photo, colour dots, save and quick add. */
export function HomeCard({ product, isNew }: { product: ProductDetail; isNew: boolean }) {
  const { add, setBagOpen } = useCart();
  const { has, toggle } = useWishlist();
  const [failed, setFailed] = useState(false);

  const colour = product.options.find((o) => /colou?r/i.test(o.name));
  const [slug, setSlug] = useState(colour?.terms[0]?.slug ?? "");
  const variation = colour ? product.variations.find((v) => v.values[colour.name] === slug) : undefined;
  const colourName = colour?.terms.find((t) => t.slug === slug)?.name ?? product.colours.join(" / ");

  const main = variation?.image ?? product.image;
  // With several colours the other photos show other colours, so only offer a second view on single-colour pieces.
  const second = colour ? null : product.images.find((i) => i.id !== main?.id) ?? null;

  const needsChoice = product.options.length > (colour ? 1 : 0);
  const addId = product.type === "simple" ? product.id : variation?.id;
  const price = variation?.price || product.price;
  const canAdd = !needsChoice && !!addId && price > 0 && (variation?.inStock ?? product.inStock);
  const href = `/product/${product.slug}`;
  const saved = has(product.id);

  async function quickAdd() {
    if (!addId) return;
    setFailed(false);
    const meta = colour ? [{ name: colour.name, value: colourName }] : [];
    const done = add(addId, 1, { name: product.name, slug: product.slug, unitPrice: price, image: main, meta });
    setBagOpen(true);
    if (!(await done)) setFailed(true);
  }

  const actionClass = "z-qa absolute bottom-2 right-2 flex h-11 w-11 items-center justify-center rounded-full bg-z-bg text-z-ink disabled:opacity-60 lg:inset-x-0 lg:bottom-0 lg:h-[52px] lg:w-full lg:rounded-none";
  const actionText = needsChoice ? "Choose options" : canAdd ? "Quick add" : "View piece";
  const inner = (
    <>
      <Icon name={canAdd ? "plus" : "back"} width={20} height={20} className={`lg:hidden ${canAdd ? "" : "rotate-180"}`} />
      <span className="hidden text-[13px] uppercase tracking-[0.2em] lg:inline">{actionText}</span>
    </>
  );

  return (
    <li className="z-card z-tile">
      <div className="relative overflow-hidden bg-z-alt">
        <PreloadLink href={href} photos={[main?.src, product.image?.src]} aria-label={product.name} className="z-snap relative aspect-[4/5]">
          <span className="relative h-full w-full flex-none snap-start overflow-hidden">
            {main && <PhotoPreview src={main.src} />}
            {main ? <Image key={main.id} src={main.src} alt={`${product.name} in ${colourName || "leather"}`} fill sizes="(min-width: 1024px) 300px, 50vw" className="z-im object-cover" /> : <ImagePlaceholder />}
          </span>
          {second && <span className="z-alt relative h-full w-full flex-none snap-start lg:absolute lg:inset-0"><Image src={second.src} alt="" fill sizes="(min-width: 1024px) 300px, 50vw" className="object-cover" /></span>}
        </PreloadLink>
        {isNew && <span className="pointer-events-none absolute left-2 top-2.5 bg-z-bg px-2 py-[5px] text-[10px] uppercase leading-none tracking-[0.18em] lg:left-3 lg:top-3.5 lg:px-2.5 lg:py-1.5">New</span>}
        <button type="button" aria-pressed={saved} aria-label={saved ? `Remove ${product.name} from saved` : `Save ${product.name}`} onClick={() => toggle(toSaved(product))} className={`z-pop absolute right-0 top-0 flex h-11 w-11 items-center justify-center lg:right-1 lg:top-1 ${saved ? "text-z-accent" : "text-z-ink"}`}>
          <Icon name={saved ? "heart-fill" : "heart"} />
        </button>
        {canAdd
          ? <button type="button" onClick={() => void quickAdd()} aria-label={`Add ${product.name} to bag`} className={actionClass}>{inner}</button>
          : <Link href={href} aria-label={`${actionText}: ${product.name}`} className={actionClass}>{inner}</Link>}
      </div>

      <h3 className="pt-3 text-[20px] leading-[1.2] lg:pt-4 lg:text-[24px]"><Link href={href}>{product.name}</Link></h3>
      <p className="mt-[3px] text-[13px] text-z-muted lg:mt-1 lg:text-[14px]">{[colourName, product.categories[0]?.name].filter(Boolean).join(" · ")}</p>
      {product.reviewCount > 0 && <p className="mt-1.5 flex items-center gap-1.5 text-[12px] text-z-muted"><Stars value={product.rating} className="text-[13px]" />{product.reviewCount}</p>}

      <div className="lg:flex lg:items-center lg:justify-between">
        <div className="-ml-[13px] flex h-9 items-center lg:-ml-2">
          {colour ? colour.terms.map((t) => (
            <button key={t.slug} type="button" aria-label={t.name} aria-pressed={t.slug === slug} onClick={() => setSlug(t.slug)} className="flex h-11 w-11 items-center justify-center lg:w-[34px]">
              <span className={`h-[18px] w-[18px] rounded-full lg:h-4 lg:w-4 ${t.slug === slug ? "ring-1 ring-z-ink ring-offset-2 ring-offset-z-bg" : ""}`} style={{ background: swatchFor(t.name) }} />
            </button>
          )) : product.colours.map((c) => <span key={c} aria-hidden className="flex w-11 justify-center lg:w-[34px]"><span className="h-[18px] w-[18px] rounded-full lg:h-4 lg:w-4" style={{ background: swatchFor(c) }} /></span>)}
        </div>
        <p className="text-[14px] lg:text-[15px]"><Price amount={price} max={variation ? undefined : product.priceMax} /></p>
      </div>
      {failed && <p role="alert" className="mt-1 text-[13px] text-error">Couldn’t add this. Please try again.</p>}
    </li>
  );
}
