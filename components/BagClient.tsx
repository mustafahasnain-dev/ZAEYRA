"use client";

import Link from "next/link";
import { isPending, useCart } from "./Providers";
import { Quantity } from "./Quantity";
import { ProductImage } from "./ProductImage";
import { EmptyState, ErrorState } from "./States";
import { formatPKR } from "@/lib/format";
import { SITE } from "@/lib/site";

/** Screen 6 — Bag (Store API cart). */
export function BagClient() {
  const { cart, loading, error, busy, setQuantity, remove, refresh } = useCart();

  if (loading) return <div className="space-y-4 px-gutter" aria-busy="true" aria-label="Loading bag">{[0, 1].map((i) => <div key={i} className="h-28 animate-pulse bg-stone" />)}</div>;
  if (!cart) return <ErrorState message={error ?? "Your bag couldn’t be loaded."} onRetry={refresh} />;
  if (cart.items.length === 0) return <EmptyState title="Your bag is empty" body="Pieces you add will wait for you here." href="/shop" cta="Start shopping" />;

  const remaining = SITE.freeDeliveryOver - cart.subtotal;
  const bagTotal = cart.subtotal + (remaining > 0 ? SITE.deliveryFee : 0);
  return (
    <div className="pb-6 md:grid md:grid-cols-[1fr_380px] md:items-start md:gap-14 md:px-gutter md:pb-16">
      {error && <p role="alert" className="mx-gutter mb-4 border border-error px-3 py-2 text-[13px] text-error">{error}</p>}
      <ul className="px-gutter md:px-0" aria-busy={busy}>
        {cart.items.map((l) => (
          <li key={l.key} className="grid grid-cols-[96px_1fr] gap-4 border-b border-hairline py-5">
            <Link href={`/product/${l.slug}`} className="block aspect-[4/5]"><ProductImage image={l.image} name={l.name} sizes="96px" /></Link>
            <div className="flex flex-col">
              <div className="flex justify-between gap-3">
                <h2 className="font-sans text-[15px] font-medium leading-tight">{l.name}</h2>
                <p className="tabular-nums">{formatPKR(l.lineTotal)}</p>
              </div>
              {l.meta.length > 0 && <p className="mt-1 text-[13px] text-taupe">{l.meta.map((m) => `${m.name === "Color" ? "Colour" : m.name}: ${m.value}`).join(" · ")}</p>}
              <div className="mt-auto flex items-center justify-between pt-3">
                <Quantity value={l.quantity} disabled={isPending(l)} label={`Quantity for ${l.name}`} onChange={(n) => void setQuantity(l.key, n)} />
                <button type="button" disabled={isPending(l)} onClick={() => void remove(l.key)} aria-label={`Remove ${l.name} from bag`} className="min-h-touch px-2 text-[13px] text-taupe underline underline-offset-4">Remove</button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className="md:sticky md:top-28 md:bg-stone md:p-7">
      <dl className="mx-gutter space-y-2 py-6 text-[14px] md:mx-0 md:pt-0">
        <div className="flex justify-between"><dt className="text-taupe">Subtotal</dt><dd className="tabular-nums">{formatPKR(cart.subtotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-taupe">Delivery</dt><dd>{remaining <= 0 ? "Free" : formatPKR(SITE.deliveryFee)}</dd></div>
        <div className="flex justify-between border-t border-ink/20 pt-3 text-[17px]"><dt>Total</dt><dd className="tabular-nums">{formatPKR(bagTotal)}</dd></div>
      </dl>
      {remaining > 0 && <p className="mx-gutter text-[13px] text-taupe md:mx-0">Add {formatPKR(remaining)} more for free delivery.</p>}

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-hairline bg-ivory px-gutter py-3 md:static md:mt-5 md:max-w-none md:border-0 md:bg-transparent md:px-0 md:py-0">
        <Link href="/checkout" className="btn-primary">Checkout · {formatPKR(bagTotal)}</Link>
      </div>
      </aside>
    </div>
  );
}
