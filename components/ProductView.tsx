"use client";

import { useMemo, useState } from "react";
import type { ProductDetail } from "@/lib/woo/types";
import { Gallery } from "./Gallery";
import { Quantity } from "./Quantity";
import { HeartButton } from "./HeartButton";
import { Price } from "./Price";
import { useCart } from "./Providers";
import { swatchFor } from "@/lib/site";
import Link from "next/link";

const isColour = (n: string) => /colou?r/i.test(n);

/** Client part of Screen 5: gallery, variant selection, quantity and the sticky bottom bar. Static sections arrive as children. */
export function ProductView({ product, children }: { product: ProductDetail; children: React.ReactNode }) {
  const { add, setBagOpen } = useCart();
  const [selected, setSelected] = useState<Record<string, string>>(() => {
    const first: Record<string, string> = {};
    const colour = product.options.find((o) => isColour(o.name));
    if (colour) first[colour.name] = colour.terms[0].slug;
    return first;
  });
  const [qty, setQty] = useState(1);
  const [status, setStatus] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const isVariable = product.type === "variable";
  const match = useMemo(() => {
    if (!isVariable || !product.options.every((o) => selected[o.name])) return null;
    return product.variations.find((v) => product.options.every((o) => v.values[o.name] === selected[o.name])) ?? null;
  }, [isVariable, product, selected]);

  /** A term is available when some in-stock variation fits the other current selections. */
  const available = (optName: string, slug: string) =>
    product.variations.some((v) => v.inStock && v.values[optName] === slug &&
      product.options.every((o) => o.name === optName || !selected[o.name] || v.values[o.name] === selected[o.name]));

  // Show the chosen colour straight away, before a size is picked.
  const colourOption = product.options.find((o) => isColour(o.name));
  const shown = match ?? (colourOption && product.variations.find((v) => v.image && v.values[colourOption.name] === selected[colourOption.name]));

  // The default colour’s photo goes first, so the page opens on it without waiting or scrolling.
  const images = useMemo(() => {
    const colour = product.options.find((o) => isColour(o.name));
    const first = colour && product.variations.find((v) => v.image && v.values[colour.name] === colour.terms[0]?.slug)?.image?.id;
    return first ? [...product.images].sort((a, b) => Number(b.id === first) - Number(a.id === first)) : product.images;
  }, [product]);

  const missing = product.options.find((o) => !selected[o.name]);
  const price = match ? match.price : product.price;
  const priceMax = match ? undefined : product.priceMax;
  const purchasable = isVariable ? !!match && match.inStock && match.price > 0 : product.inStock && product.price > 0;
  const targetId = isVariable ? match?.id : product.id;

  let label = "Add to bag";
  if (isVariable && missing) label = `Select ${missing.name.toLowerCase()}`;
  else if (!purchasable) label = price > 0 ? "Sold out" : "Unavailable";

  async function addToBag() {
    if (!targetId || !purchasable) return;
    const meta = product.options.map((o) => ({ name: o.name, value: o.terms.find((t) => t.slug === selected[o.name])?.name ?? "" }));
    const done = add(targetId, qty, { name: product.name, slug: product.slug, unitPrice: price, image: match?.image ?? product.image, meta });
    setBagOpen(true);
    setStatus({ kind: "ok", text: "Added to your bag." });
    if (!(await done)) setStatus({ kind: "err", text: "We couldn’t add this to your bag. Please try again." });
  }

  return (
    <div className="md:grid md:grid-cols-2 md:items-start md:gap-14 md:px-gutter md:pt-8">
      <div className="md:sticky md:top-28"><Gallery images={images} name={product.name} focusId={shown?.image?.id} /></div>
      <div className="px-gutter pt-6 md:px-0 md:pt-0">
        <p className="text-[12px] uppercase tracking-[0.24em] text-z-accent">{product.categories[0]?.name}</p>
        <h1 className="mt-2 text-[40px] md:text-[56px]">{product.name}</h1>
        <p className="mt-3 text-[18px]"><Price amount={price} max={priceMax} /></p>
        {product.shortDescription && <p className="mt-4 text-taupe">{product.shortDescription}</p>}

        {product.options.map((o) => (
          <fieldset key={o.name} className="mt-7">
            <legend className="text-[12px] uppercase tracking-[0.16em] text-taupe">
              {o.name}{selected[o.name] && <span className="ml-2 normal-case tracking-normal text-ink">{o.terms.find((t) => t.slug === selected[o.name])?.name}</span>}
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {o.terms.map((t) => {
                const ok = available(o.name, t.slug);
                const on = selected[o.name] === t.slug;
                return isColour(o.name) ? (
                  <button key={t.slug} type="button" aria-pressed={on} aria-label={`${t.name}${ok ? "" : ", unavailable"}`} disabled={!ok}
                    onClick={() => setSelected({ ...selected, [o.name]: t.slug })}
                    className={`flex min-h-touch min-w-touch items-center justify-center rounded-full border ${on ? "border-ink" : "border-transparent"} disabled:opacity-30`}>
                    <span className="h-7 w-7 rounded-full border border-hairline" style={{ background: swatchFor(t.name) }} />
                  </button>
                ) : (
                  <button key={t.slug} type="button" aria-pressed={on} disabled={!ok}
                    onClick={() => setSelected({ ...selected, [o.name]: t.slug })}
                    className={`min-h-touch min-w-[64px] border px-4 text-[14px] ${on ? "border-ink bg-ink text-ivory" : "border-ink"} disabled:text-taupe/60 disabled:line-through disabled:opacity-60`}>
                    {t.name}
                    {!ok && <span className="sr-only"> (out of stock)</span>}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}

        <div className="mt-7 flex items-center justify-between">
          <span className="text-[12px] uppercase tracking-[0.16em] text-taupe">Quantity</span>
          <Quantity value={qty} onChange={setQty} />
        </div>

        <div className="mt-8">{children}</div>

      {/* Sticky bottom bar (mobile); inline under the options on desktop */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-hairline bg-ivory px-gutter pb-[max(12px,env(safe-area-inset-bottom))] pt-3 md:static md:mt-8 md:max-w-none md:border-0 md:px-0 md:pb-0">
        <p role="status" className={`mb-2 text-[13px] ${status?.kind === "err" ? "text-error" : "text-success"}`}>
          {status?.text}{status?.kind === "ok" && <> <Link href="/bag" className="underline underline-offset-2">View bag</Link></>}
        </p>
        <div className="grid grid-cols-[auto_1fr] items-center gap-3">
          <HeartButton product={product} showLabel className="min-h-[52px] border border-ink px-4" />
          <button type="button" className="btn-primary" disabled={!purchasable} onClick={addToBag}>{label}</button>
        </div>
      </div>
      </div>
    </div>
  );
}
