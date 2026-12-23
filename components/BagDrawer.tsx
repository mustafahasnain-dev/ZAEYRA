"use client";

import Link from "next/link";
import { isPending, useCart } from "./Providers";
import { Overlay } from "./Overlay";
import { Icon } from "./Icons";
import { ProductImage } from "./ProductImage";
import { formatPKR } from "@/lib/format";
import { SITE } from "@/lib/site";

export function BagDrawer() {
  const { cart, loading, error, busy, remove, refresh, bagOpen, setBagOpen } = useCart();
  if (!bagOpen) return null;
  const close = () => setBagOpen(false);
  const items = cart?.items ?? [];
  const subtotal = cart?.subtotal ?? 0;
  const left = SITE.freeDeliveryOver - subtotal;

  return (
    <Overlay label="Your bag" onClose={close}>
      <button type="button" aria-label="Close bag" tabIndex={-1} onClick={close} className="absolute inset-0 bg-[#0f0b08]/55" />
      <div className="absolute inset-y-0 right-0 flex w-full flex-col bg-z-bg text-z-ink md:w-[460px]">
        <div className="flex h-16 flex-none items-center justify-between border-b border-z-line pl-6 pr-2 md:h-20 md:pl-8 md:pr-3">
          <h2 className="text-[28px] md:text-[32px]">Your bag ({cart?.count ?? 0})</h2>
          <button type="button" data-autofocus aria-label="Close bag" onClick={close} className="flex h-12 w-12 items-center justify-center"><Icon name="close" width={24} height={24} /></button>
        </div>
        {items.length > 0 && (
          <div className="flex-none bg-z-alt px-6 py-4 md:px-8">
            <p className="text-[14px]">{left > 0 ? <>You are <span className="font-medium">{formatPKR(left)}</span> away from free delivery</> : "Your order has free delivery"}</p>
            <div className="mt-2.5 h-1 bg-z-line"><div className="h-1 bg-z-accent" style={{ width: `${Math.min(100, (subtotal / SITE.freeDeliveryOver) * 100)}%` }} /></div>
          </div>
        )}
        <div className="flex-1 overflow-y-auto px-6 py-2 md:px-8" aria-busy={busy}>
          {error && (
            <div role="alert" className="py-4 text-[14px] text-error">{error} <button type="button" onClick={() => void refresh()} className="min-h-touch underline">Try again</button></div>
          )}
          {loading && !cart && <p className="py-12 text-center text-z-muted">Loading your bag…</p>}
          {cart && items.length === 0 && <p className="py-12 text-center text-[15px] text-z-muted">Your bag is empty.</p>}
          <ul>
            {items.map((l) => (
              <li key={l.key} className="flex gap-4 border-b border-z-line py-[18px]">
                <Link href={`/product/${l.slug}`} onClick={close} className="h-20 w-16 flex-none md:h-[90px] md:w-[72px]"><ProductImage image={l.image} name={l.name} sizes="72px" /></Link>
                <div className="min-w-0 flex-1">
                  <p className="font-serif text-[20px] leading-tight md:text-[22px]">{l.name}</p>
                  <p className="mt-0.5 text-[13px] text-z-muted">{[...l.meta.map((m) => m.value), `Qty ${l.quantity}`].join(" · ")}</p>
                  <p className="mt-1.5 text-[14px] tabular-nums">{formatPKR(l.lineTotal)}</p>
                </div>
                <button type="button" disabled={isPending(l)} onClick={() => void remove(l.key)} aria-label={`Remove ${l.name}`} className="h-11 self-start text-[13px] text-z-muted underline disabled:opacity-40">Remove</button>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex-none border-t border-z-line px-6 pb-7 pt-4 md:px-8">
          {items.length > 0 && (
            <>
              <p className="mb-3.5 flex justify-between text-[15px]"><span>Subtotal</span><span className="tabular-nums">{formatPKR(subtotal)}</span></p>
              <Link href="/checkout" onClick={close} className="z-btn h-[54px] w-full bg-z-dark font-medium text-z-bg">Checkout</Link>
              <Link href="/bag" onClick={close} className="mt-1 flex h-11 items-center justify-center text-[14px] underline">View bag and change quantities</Link>
            </>
          )}
          <button type="button" onClick={close} className="h-11 w-full text-[14px] underline">Continue shopping</button>
          <p className="mt-1 text-center text-[12px] text-z-muted">Cash on delivery available</p>
        </div>
      </div>
    </Overlay>
  );
}
