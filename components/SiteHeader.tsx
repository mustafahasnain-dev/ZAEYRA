"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart, useUi } from "./Providers";
import { Icon } from "./Icons";
import { SearchResults } from "./SearchResults";

/**
 * The circle at the far left. With reels it shows a piece's photo, a play sign and a "Shop reels" tag,
 * so shoppers can tell there is something to watch; without them it is the Z mark that goes home.
 */
function Mark({ reelCover }: { reelCover: string | null | undefined }) {
  const { setPanel } = useUi();
  const cls = "ring-spin h-10 w-10";
  const face = "relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#f3eee6] text-z-accent";
  // `undefined` means there are no reels; `null` means there are reels but no photo for the first one.
  if (reelCover === undefined) return <Link href="/" aria-label="ZAEYRA home" className={cls}><span className={`${face} font-serif text-[22px] font-semibold leading-none`}>Z</span></Link>;
  return (
    <button type="button" aria-haspopup="dialog" aria-label="Watch and shop reels" onClick={() => setPanel("reels")} className="relative flex-none">
      <span className={cls}>
        <span className={face}>
          {reelCover && <><Image src={reelCover} alt="" fill sizes="40px" className="object-cover" /><span className="absolute inset-0 bg-black/30" /></>}
          <Icon name="play" width={18} height={18} className={`relative ${reelCover ? "text-white" : ""}`} />
        </span>
      </span>
      <span aria-hidden className="absolute -bottom-[9px] left-1/2 z-[3] -translate-x-1/2 whitespace-nowrap rounded-full bg-z-accent px-1.5 py-[3px] text-[9px] font-semibold leading-none text-white shadow-[0_2px_6px_rgba(15,11,8,.3)]">Shop reels</span>
    </button>
  );
}

/** Desktop search that grows out of its icon. */
function InlineSearch({ circle }: { circle: string }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const path = usePathname();
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    if (!open) return;
    input.current?.focus({ preventScroll: true });
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); toggle.current?.focus({ preventScroll: true }); } };
    window.addEventListener("pointerdown", away);
    window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("pointerdown", away); window.removeEventListener("keydown", esc); };
  }, [open]);
  return (
    <div ref={box} className="relative flex items-center">
      <form role="search" action="/search" inert={!open} className={`glass absolute right-0 top-1/2 flex h-10 -translate-y-1/2 items-center overflow-hidden rounded-full transition-[width,opacity] duration-[340ms] ease-[cubic-bezier(.4,0,.2,1)] ${open ? "w-[240px] opacity-100" : "w-9 opacity-0"}`}>
        <label htmlFor="header-q" className="sr-only">Search the collection</label>
        <input ref={input} id="header-q" name="q" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" placeholder="Search" className="h-full w-full bg-transparent pl-5 pr-11 text-[13px] text-white outline-none placeholder:text-white/80" />
      </form>
      <button ref={toggle} type="button" aria-expanded={open} aria-label={open ? "Close search" : "Search"} onClick={() => setOpen(!open)} className={`${open ? "round h-9 w-9 text-white" : circle} relative`}><Icon name={open ? "close" : "search"} width={18} height={18} /></button>
      {open && <div className="absolute right-0 top-[calc(100%+14px)] max-h-[70vh] w-[340px] overflow-y-auto rounded-2xl bg-z-bg shadow-[0_12px_36px_rgba(15,11,8,.18)]"><SearchResults q={q} onPick={() => setOpen(false)} /></div>}
    </div>
  );
}

/**
 * Floating header. Over the hero it is a glass bar with the wordmark in the middle; once the page moves the bar
 * melts away, each icon gets its own glass circle and the wordmark slides to the left.
 */
export function SiteHeader({ reelCover }: { reelCover: string | null | undefined }) {
  const path = usePathname();
  const { cart, setBagOpen } = useCart();
  const { panel, setPanel, setQuick } = useUi();
  const n = cart?.count ?? 0;
  const home = path === "/";
  const menu = panel === "menu";
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    // Separate limits, so the bar does not flicker around one point.
    const onScroll = () => setScrolled((was) => window.scrollY > (was ? 12 : 40));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => { setPanel(null); setQuick(null); setBagOpen(false); }, [path, setPanel, setQuick, setBagOpen]);

  const overHero = home && !scrolled && !menu;
  const circle = `round h-10 w-10 text-white lg:h-[35px] lg:w-[35px] ${overHero ? "glass lg:!bg-transparent lg:!shadow-none lg:!backdrop-blur-none" : "glass"}`;
  const wordmark = overHero || menu ? "text-[#ede5d8]" : "text-z-accent";
  const badge = n > 0 && <span className="absolute -right-1 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-z-accent px-1 text-[10px] font-semibold text-white">{n}</span>;

  return (
    <header className={`pointer-events-none fixed inset-x-0 top-0 px-2 pt-3 lg:pt-[18px] ${menu ? "z-[61]" : "z-40"}`}>
      <div className="relative h-[52px] lg:h-[60px]">
        {/* The bar is its own layer: a blurred parent would stop the icons blurring the page behind them. */}
        <span aria-hidden className={`glass absolute inset-0 rounded-[25px] !bg-[#17120e]/45 transition-opacity duration-300 max-lg:hidden ${overHero ? "opacity-100" : "opacity-0"}`} />
        <div className="relative flex h-full items-center justify-between px-2 lg:px-5 [&>*]:pointer-events-auto">
          <div className="flex items-center gap-2">
            <Mark reelCover={reelCover} />
            <button type="button" aria-haspopup="dialog" aria-expanded={menu} aria-label={menu ? "Close menu" : "Open menu"} onClick={() => setPanel(menu ? null : "menu")} className={`${circle} max-lg:!hidden`}><Icon name={menu ? "close" : "chevron"} width={menu ? 18 : 26} height={menu ? 18 : 26} /></button>
          </div>
          <Link href="/" aria-label="ZAEYRA home" className={`absolute top-1/2 -translate-y-1/2 font-serif text-[23px] font-medium leading-none tracking-[0.2em] transition-[left,transform,color] duration-[450ms] ease-[cubic-bezier(.16,1,.3,1)] max-lg:left-[60px] lg:text-[30px] ${wordmark} ${scrolled ? "lg:left-[116px]" : "lg:left-1/2 lg:-translate-x-1/2"}`}>ZAEYRA</Link>
          <div className="flex items-center gap-2 lg:gap-3">
            <div className="flex items-center gap-3 max-lg:hidden">
              <InlineSearch circle={circle} />
              <Link href="/account" aria-label="Account" className={circle}><Icon name="user" width={18} height={18} /></Link>
              <button type="button" aria-haspopup="dialog" aria-label="Saved pieces" onClick={() => setPanel("saved")} className={circle}><Icon name="heart" width={18} height={18} /></button>
            </div>
            <button type="button" aria-haspopup="dialog" aria-label={n ? `Bag, ${n} item${n > 1 ? "s" : ""}` : "Bag, empty"} onClick={() => { setPanel(null); setBagOpen(true); }} className={`${circle} relative`}><Icon name="bag" width={18} height={18} />{badge}</button>
            <button type="button" aria-haspopup="dialog" aria-expanded={menu} aria-label={menu ? "Close menu" : "Open menu"} onClick={() => setPanel(menu ? null : "menu")} className={`${circle} lg:!hidden`}><Icon name={menu ? "close" : "chevron"} width={menu ? 18 : 24} height={menu ? 18 : 24} /></button>
          </div>
        </div>
      </div>
    </header>
  );
}
