"use client";

import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/woo/types";
import { ProductCard } from "./ProductCard";

/** Row of product cards that scrolls sideways, with a slim position bar on phones. `grid` lays four out flat on desktop. */
export function ProductRow({ products, grid = false }: { products: Product[]; grid?: boolean }) {
  const ref = useRef<HTMLUListElement>(null);
  const [bar, setBar] = useState({ x: 0, w: 1 });
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const measure = () => { const el = ref.current; if (el) setBar({ x: el.scrollLeft / el.scrollWidth, w: el.clientWidth / el.scrollWidth }); };
  useEffect(() => { ref.current?.scrollTo({ left: 0 }); measure(); window.addEventListener("resize", measure); return () => window.removeEventListener("resize", measure); }, [products]);
  return (
    <>
      <ul ref={ref} onScroll={measure}
        onPointerDown={(e) => { if (e.pointerType === "mouse" && e.button === 0) drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false }; }}
        onPointerMove={(e) => { const d = drag.current; if (!d) return; const by = e.clientX - d.x; if (!d.moved && Math.abs(by) < 5) return; if (!d.moved) { d.moved = true; e.currentTarget.style.scrollSnapType = "none"; e.currentTarget.setPointerCapture(e.pointerId); } e.currentTarget.scrollLeft = d.left - by; }}
        onPointerUp={(e) => { e.currentTarget.style.scrollSnapType = ""; setTimeout(() => { drag.current = null; }, 0); }} onPointerCancel={() => { drag.current = null; }}
        onClickCapture={(e) => { if (drag.current?.moved) { e.preventDefault(); e.stopPropagation(); } }} onDragStart={(e) => e.preventDefault()}
        className={`z-snap -mx-4 scroll-px-4 gap-1.5 px-4 md:gap-2.5 lg:mx-0 lg:scroll-px-0 lg:px-0 ${grid ? "lg:grid lg:grid-cols-4 lg:overflow-visible" : ""}`}>
        {products.map((p, i) => <ProductCard key={p.id} product={p} order={Math.min(i, 4)} veil className={`w-[55vw] flex-none snap-start md:w-[31vw] ${grid ? "lg:w-auto" : "lg:w-[calc((100%-40px)/4.5)]"}`} />)}
      </ul>
      {bar.w < 0.99 && <div aria-hidden className="mt-4 h-[5px] overflow-hidden rounded-full bg-z-ink/10 lg:hidden"><span className="block h-full rounded-full bg-z-accent" style={{ width: `${bar.w * 100}%`, transform: `translateX(${(bar.x / bar.w) * 100}%)` }} /></div>}
    </>
  );
}
