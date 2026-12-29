"use client";

import Link from "next/link";
import { isPending, useCart } from "./Providers";
import { Dim, Overlay } from "./Overlay";
import { Icon } from "./Icons";
import { ProductImage } from "./ProductImage";
import { formatPKR } from "@/lib/format";
import { SITE } from "@/lib/site";
import type { CartLine, WooImage } from "@/lib/woo/types";

/** A piece suggested inside the bag. */
export interface Pick4 { slug: string; name: string; image: WooImage | null }

/** The frosted sheet shared by the bag and the saved list. */
export const SHEET = "ov-right absolute inset-y-0 right-0 flex w-full flex-col border-l border-white/60 bg-z-bg/90 text-z-ink backdrop-blur-[18px] max-sm:max-w-[90vw] sm:w-[450px]";
export const CLOSE = "flex h-10 w-10 flex-none items-center justify-center rounded-[10px] bg-white text-z-ink lg:h-8 lg:w-8";

function Line({ l, onClose }: { l: CartLine; onClose: () => void }) {
  const { remove, setQuantity } = useCart();
  const wait = isPending(l);
  const step = "flex h-9 w-8 items-center justify-center text-z-muted disabled:opacity-30";
  return (
    <li className="flex gap-3 rounded-[20px] border border-z-line bg-white/75 p-[3px]">
      <Link href={`/product/${l.slug}`} onClick={onClose} className="h-[112px] w-[82px] flex-none overflow-hidden rounded-[16px] sm:h-[120px] sm:w-[90px]"><ProductImage image={l.image} name={l.name} sizes="90px" /></Link>
      <div className="flex min-w-0 flex-1 flex-col pb-1.5 pr-2.5 pt-3.5">
        <div className="flex justify-between gap-3">
          <Link href={`/product/${l.slug}`} onClick={onClose} className="text-[13px] leading-[1.25] sm:text-[14px]">{l.name}</Link>
          <p className="whitespace-nowrap text-[12px] font-semibold tabular-nums sm:text-[13px]">{formatPKR(l.lineTotal)}</p>
        </div>
        <div className="mt-auto flex items-center justify-between gap-2 text-[12px] sm:text-[13px]">
          <p className="min-w-0 text-z-muted">{l.meta.map((m) => <span key={m.name} className="mr-2 inline-block">{m.name === "Color" ? "Colour" : m.name} <b className="font-semibold text-z-ink">{m.value}</b></span>)}</p>
          <div className="flex flex-none items-center" role="group" aria-label={`Quantity for ${l.name}`}>
            <button type="button" aria-label="Decrease quantity" disabled={wait || l.quantity <= 1} onClick={() => void setQuantity(l.key, l.quantity - 1)} className={step}><Icon name="minus" width={12} height={12} /></button>
            <output aria-live="polite" className="min-w-4 text-center tabular-nums text-z-muted">{l.quantity}</output>
            <button type="button" aria-label="Increase quantity" disabled={wait || l.quantity >= 10} onClick={() => void setQuantity(l.key, l.quantity + 1)} className={step}><Icon name="plus" width={12} height={12} /></button>
            <button type="button" aria-label={`Remove ${l.name}`} disabled={wait} onClick={() => void remove(l.key)} className={`${step} ml-1`}><Icon name="trash" width={17} height={17} /></button>
          </div>
        </div>
      </div>
    </li>
  );
}

export function BagDrawer({ picks }: { picks: Pick4[] }) {
  const { cart, loading, error, busy, refresh, bagOpen, setBagOpen } = useCart();
  const close = () => setBagOpen(false);
  const items = cart?.items ?? [];
  const subtotal = cart?.subtotal ?? 0;
  const left = SITE.freeDeliveryOver - subtotal;
  const checkout = "pill h-[46px] w-full !rounded-[10px] text-[14px]";

  return (
    <Overlay open={bagOpen} label="Your bag" onClose={close}>
      <Dim onClose={close} label="Close bag" />
      <div className={`${SHEET} p-6`}>
        <div className="mb-5 flex flex-none items-center justify-between">
          <button type="button" data-autofocus aria-label="Close bag" onClick={close} className={CLOSE}><Icon name="close" width={16} height={16} /></button>
          <h2 className="font-sans text-[13px] font-semibold text-z-accent">Your bag <span className="ml-1 text-[11px] font-normal tabular-nums text-z-ink">( {formatPKR(subtotal)} )</span></h2>
        </div>

        <div className="no-bar min-h-0 flex-1 overflow-y-auto" aria-busy={busy}>
          {error && <div role="alert" className="pb-4 text-[14px] text-error">{error} <button type="button" onClick={() => void refresh()} className="min-h-touch underline">Try again</button></div>}
          {loading && !cart && <p className="py-12 text-center text-z-muted">Loading your bag…</p>}
          {cart && items.length === 0 && (
            <>
              <p className="pt-4 text-[20px] font-medium leading-tight tracking-[-0.04em] text-z-accent sm:text-[22px]">Your bag is empty!</p>
              <p className="mt-1 text-[13px]">Let’s get started</p>
              <Link href="/shop/all" onClick={close} className="pill mt-6 h-10 gap-2 px-[18px] text-[13px]">Shop now <Icon name="arrow-up" width={13} height={13} /></Link>
              {picks.length > 0 && (
                <div className="mt-7 pb-6">
                  <div className="mb-2.5 flex items-center justify-between gap-3"><p className="text-[13px] font-medium tracking-[-0.03em]">Curated collection for you</p><Link href="/shop/all" onClick={close} className="pill h-7 px-3 text-[11px]">Discover more</Link></div>
                  <ul className="grid grid-cols-4 gap-1.5">
                    {picks.map((p) => <li key={p.slug}><Link href={`/product/${p.slug}`} onClick={close} aria-label={p.name} className="block aspect-[3/4] overflow-hidden rounded-[14px]"><ProductImage image={p.image} name={p.name} sizes="100px" /></Link></li>)}
                  </ul>
                </div>
              )}
            </>
          )}
          <ul className="space-y-2.5">{items.map((l) => <Line key={l.key} l={l} onClose={close} />)}</ul>
        </div>

        <div className="flex-none border-t border-z-ink/15 pb-[env(safe-area-inset-bottom)] pt-4">
          {items.length > 0 && <p className="mb-2 text-[12px] text-z-muted">{left > 0 ? `${formatPKR(left)} away from free delivery` : "Your order has free delivery"}</p>}
          <p className="mb-3 flex justify-between text-[13px] font-semibold"><span>Total</span><span className="tabular-nums">{formatPKR(subtotal)}</span></p>
          {items.length > 0 ? <Link href="/checkout" onClick={close} className={checkout}>Check out</Link> : <button type="button" disabled className={checkout}>Check out</button>}
        </div>
      </div>
    </Overlay>
  );
}
