"use client";

import { useState } from "react";
import type { Product } from "@/lib/woo/types";
import { Reveal, SlidingTabs } from "./Motion";
import { ProductRow } from "./ProductRow";

export function ProductTabs({ tabs }: { tabs: { label: string; products: Product[] }[] }) {
  const [i, setI] = useState(0);
  return (
    <section aria-label="More from ZAEYRA" className="px-4 pt-14 lg:px-7">
      <Reveal className="mb-5 flex justify-center"><SlidingTabs label="Collections" tabs={tabs.map((t) => t.label)} value={i} onChange={setI} /></Reveal>
      <ProductRow products={tabs[i].products} />
    </section>
  );
}
