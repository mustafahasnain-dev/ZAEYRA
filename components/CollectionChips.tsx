"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

/** Row of collection links; the current one is filled and scrolled into view. */
export function CollectionChips({ items, current }: { items: { slug: string; title: string }[]; current: string }) {
  const on = useRef<HTMLAnchorElement>(null);
  useEffect(() => { const a = on.current, row = a?.closest("ul"); if (a && row) row.scrollLeft = a.offsetLeft - row.clientWidth / 2 + a.offsetWidth / 2; }, [current]);
  return (
    <nav aria-label="Collections">
      <ul className="no-bar relative flex gap-2.5 overflow-x-auto overflow-y-hidden px-4 py-1.5 lg:flex-wrap lg:px-7">
        {items.map((c) => <li key={c.slug} className="flex-none"><Link ref={c.slug === current ? on : undefined} href={`/shop/${c.slug}`} aria-current={c.slug === current ? "page" : undefined} className={`relative flex h-[27px] items-center rounded-full px-3 text-[12px] font-semibold tracking-[0.02em] transition-transform after:absolute after:-inset-y-2 after:inset-x-0 hover:scale-105 ${c.slug === current ? "bg-z-accent text-white" : "glass"}`}>{c.title}</Link></li>)}
      </ul>
    </nav>
  );
}
