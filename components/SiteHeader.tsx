"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "./Providers";
import { Icon } from "./Icons";
import { Overlay } from "./Overlay";
import { BagDrawer } from "./BagDrawer";
import { HOME, NAV } from "@/lib/home-content";

const NO_SEARCH = /^\/(search|product|bag|checkout|order-confirmed|account)/;

export function SiteHeader() {
  const path = usePathname();
  const { cart, setBagOpen } = useCart();
  const [menu, setMenu] = useState(false);
  const n = cart?.count ?? 0;
  useEffect(() => { setMenu(false); setBagOpen(false); }, [path, setBagOpen]);

  const bagButton = (
    <button type="button" aria-haspopup="dialog" aria-label={n ? `Bag, ${n} item${n > 1 ? "s" : ""}` : "Bag, empty"} onClick={() => setBagOpen(true)} className="z-pop relative flex h-12 w-12 items-center justify-center">
      <Icon name="bag" width={23} height={23} strokeWidth={1.4} />
      {n > 0 && <span className="absolute right-1 top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-z-accent px-1 text-[11px] font-medium text-z-bg">{n}</span>}
    </button>
  );

  return (
    <>
      <p className="z bg-z-dark px-4 py-[11px] text-center text-[12px] uppercase leading-[1.4] tracking-[0.14em] text-z-dink">{HOME.announcement}</p>

      <header className="z sticky top-0 z-40 bg-z-bg text-z-ink">
        {/* Phone and tablet */}
        <div className="flex h-[60px] items-center justify-between px-2 xl:hidden">
          <button type="button" aria-haspopup="dialog" aria-label="Open menu" onClick={() => setMenu(true)} className="flex h-12 w-12 items-center justify-center"><Icon name="menu" width={24} height={24} strokeWidth={1.4} /></button>
          <Link href="/" aria-label="ZAEYRA home" className="pl-[0.34em] font-serif text-[28px] font-medium tracking-[0.34em]">ZAEYRA</Link>
          {bagButton}
        </div>
        {/* Desktop */}
        <div className="mx-auto hidden h-[88px] max-w-[1320px] grid-cols-[1fr_auto_1fr] items-center px-10 xl:grid">
          <nav aria-label="Primary" className="flex gap-6 text-[13px] uppercase tracking-[0.12em] min-[1400px]:gap-8 min-[1400px]:text-[14px]">
            {NAV.map((l) => <Link key={l.label} href={l.href} aria-current={path === l.href ? "page" : undefined} className="z-nl whitespace-nowrap">{l.label}</Link>)}
          </nav>
          <Link href="/" aria-label="ZAEYRA home" className="pl-[0.38em] font-serif text-[34px] font-medium tracking-[0.38em]">ZAEYRA</Link>
          <div className="flex items-center justify-end gap-1">
            <Link href="/search" className="mr-2 flex h-11 items-center gap-2.5 border border-z-line px-4 text-[14px] text-z-muted hover:text-z-ink"><Icon name="search" width={18} height={18} />Search</Link>
            <Link href="/saved" aria-label="Saved pieces" className="z-pop flex h-11 w-11 items-center justify-center"><Icon name="heart" strokeWidth={1.4} /></Link>
            <Link href="/account" aria-label="Account" className="z-pop flex h-11 w-11 items-center justify-center"><Icon name="user" strokeWidth={1.4} /></Link>
            {bagButton}
          </div>
        </div>
        <div className="mx-4 border-t border-dashed border-z-accent/50 xl:mx-auto xl:max-w-[1240px]" />
      </header>

      {!NO_SEARCH.test(path) && (
        <div className="z bg-z-bg px-4 pb-3.5 pt-3 xl:hidden">
          <Link href="/search" className="flex h-12 items-center gap-3 border border-z-line px-4 text-[15px] text-z-muted"><Icon name="search" width={18} height={18} />Search bags, wallets, belts</Link>
        </div>
      )}

      {menu && (
        <Overlay label="Menu" onClose={() => setMenu(false)} className="overflow-y-auto bg-z-dark px-6 text-z-dink">
          <div className="flex h-[60px] items-center justify-between">
            <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full border border-dashed border-z-accentd font-serif text-[22px] text-z-accentd">Z</span>
            <button type="button" data-autofocus aria-label="Close menu" onClick={() => setMenu(false)} className="-mr-4 flex h-12 w-12 items-center justify-center"><Icon name="close" width={24} height={24} strokeWidth={1.4} /></button>
          </div>
          <nav aria-label="Menu" className="mt-7 pb-10">
            <ul>{NAV.map((l) => <li key={l.label}><Link href={l.href} onClick={() => setMenu(false)} className="flex h-[62px] items-center border-b border-dashed border-[#5a4a3c] font-serif text-[36px]">{l.label}</Link></li>)}</ul>
            <ul className="mt-9 text-[15px] text-z-dmuted">
              {[{ href: "/shop", label: "Shop all" }, { href: "/saved", label: "Saved" }, { href: "/account", label: "Account" }, { href: "/#contact", label: "Contact" }].map((l) => <li key={l.label}><Link href={l.href} onClick={() => setMenu(false)} className="flex h-11 items-center">{l.label}</Link></li>)}
            </ul>
          </nav>
        </Overlay>
      )}
      <BagDrawer />
    </>
  );
}
