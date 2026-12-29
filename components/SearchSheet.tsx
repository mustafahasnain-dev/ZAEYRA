"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useUi } from "./Providers";
import { Dim, Overlay } from "./Overlay";
import { Icon } from "./Icons";
import { SearchResults } from "./SearchResults";

/** Phone search, sliding up above the bottom bar. */
export function SearchSheet() {
  const { panel, setPanel } = useUi();
  const [q, setQ] = useState("");
  const router = useRouter();
  const close = () => setPanel(null);
  return (
    <Overlay open={panel === "search"} label="Search" onClose={close}>
      <Dim onClose={close} label="Close search" />
      <div className="ov-pop absolute inset-x-3 top-[76px] mx-auto max-w-[520px] rounded-[24px] bg-z-bg p-2.5 text-z-ink shadow-[0_12px_36px_rgba(15,11,8,.3)]">
        <form role="search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) { router.push(`/search?q=${encodeURIComponent(q.trim())}`); close(); } }} className="flex h-12 items-center gap-2 rounded-full bg-white pl-4">
          <Icon name="search" width={18} height={18} className="flex-none text-z-accent" />
          <label htmlFor="sheet-q" className="sr-only">Search the collection</label>
          <input id="sheet-q" data-autofocus value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" enterKeyHint="search" placeholder="Search bags, wallets, belts" className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-z-muted" />
          <button type="button" aria-label="Close search" onClick={close} className="flex h-12 w-12 flex-none items-center justify-center"><Icon name="close" width={18} height={18} /></button>
        </form>
        <div className="max-h-[56vh] overflow-y-auto"><SearchResults q={q} onPick={close} /></div>
      </div>
    </Overlay>
  );
}
