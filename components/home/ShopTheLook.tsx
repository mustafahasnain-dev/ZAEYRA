"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Photo } from "@/lib/home-content";
import type { Product } from "@/lib/woo/types";
import { useCart, useUi } from "../Providers";
import { Icon } from "../Icons";
import { Reveal } from "../Motion";
import { Price } from "../Price";
import { ProductImage } from "../ProductImage";

/** Wide picture with a glass button that opens the pieces shown in it, on hover or tap. */
export function ShopTheLook({ photo, products }: { photo: Photo; products: Product[] }) {
  const { add, setBagOpen } = useCart();
  const { setQuick } = useUi();
  const [open, setOpen] = useState(false);
  const cta = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!cta.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("pointerdown", away);
    window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("pointerdown", away); window.removeEventListener("keydown", esc); };
  }, [open]);

  function pick(p: Product) {
    if (p.type !== "simple" || !p.inStock || !p.price) return setQuick(p);
    void add(p.id, 1, { name: p.name, slug: p.slug, unitPrice: p.price, image: p.image, meta: [] });
    setBagOpen(true);
  }

  return (
    <Reveal as="section" aria-label="Shop this look" className="py-4 lg:py-5">
      <div className="relative h-[500px] overflow-hidden rounded-[20px] lg:h-[700px]">
        <Image src={photo.src} alt={photo.alt} fill sizes="100vw" quality={90} className="object-cover" />
        <div ref={cta} onPointerEnter={(e) => { if (e.pointerType === "mouse") setOpen(true); }} onPointerLeave={(e) => { if (e.pointerType === "mouse") setOpen(false); }} className="absolute bottom-4 right-4 flex flex-col items-end lg:right-7">
          <ul inert={!open} className={`glass mb-3 w-[280px] rounded-[16px] p-2.5 transition-[opacity,transform] duration-200 lg:w-[300px] ${open ? "" : "pointer-events-none translate-y-1.5 opacity-0"}`}>
            {products.map((p) => (
              <li key={p.id} className="flex items-center gap-2.5 rounded-xl p-1.5 hover:bg-black/10">
                <Link href={`/product/${p.slug}`} className="flex min-w-0 flex-1 items-center gap-2.5">
                  <span className="block h-11 w-11 flex-none overflow-hidden rounded-[8px]"><ProductImage image={p.image} name={p.name} sizes="44px" /></span>
                  <span className="min-w-0 text-[13px]"><span className="block truncate font-medium">{p.name}</span><Price amount={p.price} max={p.priceMax} className="text-[12px] !text-white" /></span>
                </Link>
                <button type="button" onClick={() => pick(p)} aria-label={`Add ${p.name} to bag`} className="round relative h-7 w-7 border border-white after:absolute after:-inset-2"><Icon name="plus" width={13} height={13} /></button>
              </li>
            ))}
          </ul>
          <button type="button" aria-expanded={open} onClick={(e) => { if ((e.nativeEvent as PointerEvent).pointerType !== "mouse") setOpen(!open); }} className="glass flex h-11 items-center gap-2 rounded-full px-[18px] text-[12px] font-semibold tracking-[-0.03em]"><Icon name="hanger" width={18} height={18} />Shop this look</button>
        </div>
      </div>
    </Reveal>
  );
}
