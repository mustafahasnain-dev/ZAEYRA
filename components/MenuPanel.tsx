"use client";

import Link from "next/link";
import { useUi } from "./Providers";
import { Overlay } from "./Overlay";
import { Icon } from "./Icons";
import { telLink, waLink } from "@/lib/home-content";

type L = { href: string; label: string };
const MAIN: L[] = [
  { href: "/shop/all", label: "Shop all" },
  { href: "/shop/belts", label: "Belts" },
  { href: "/shop/travel", label: "The Travel Edit" },
  { href: "/shop/gifts", label: "Gifts" },
];
const FOLDERS: { label: string; all: string; links: L[] }[] = [
  { label: "Bags", all: "/shop/bags", links: [{ href: "/shop/womens-handbags", label: "Women’s handbags" }] },
  { label: "Wallets", all: "/shop/wallets", links: [{ href: "/shop/womens-wallets", label: "Women’s wallets" }, { href: "/shop/mens-wallets", label: "Men’s wallets" }] },
  { label: "Small goods", all: "/shop/small-goods", links: [{ href: "/shop/card-holders", label: "Card holders" }, { href: "/shop/laptop-sleeves", label: "Laptop sleeves" }] },
];
const ABOUT: L[] = [{ href: "/help#craft", label: "Our story" }, { href: "/help#care", label: "Care guide" }, { href: "/help#contact", label: "Contact" }];
const HELP: L[] = [{ href: "/help#delivery", label: "Delivery" }, { href: "/help#returns", label: "Returns and exchanges" }, { href: "/help#care", label: "Repairs" }];

/** Full-screen frosted menu that wipes down from the top. The site header stays above it and closes it. */
export function MenuPanel() {
  const { panel, setPanel } = useUi();
  const close = () => setPanel(null);
  const item = (l: L, cls: string) => <li key={l.label}><Link href={l.href} onClick={close} className={`flex items-center tracking-[-0.03em] hover:underline ${cls}`}>{l.label}</Link></li>;
  const big = "min-h-touch text-[16px] font-semibold lg:min-h-[33px] lg:text-[15px]";
  const small = "min-h-touch text-[15px] lg:min-h-[24px] lg:text-[14px]";
  const chip = "glass flex h-9 items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold lg:h-[27px] lg:px-3 lg:text-[12px]";

  return (
    <Overlay open={panel === "menu"} label="Menu" onClose={close} exitMs={500}>
      <div className="ov-wipe h-full bg-[#17120e]/50 text-[#f3eee6] backdrop-blur-[50px]">
        <div className="no-bar h-full overflow-y-auto border border-white/25 px-4 pb-12 pt-[84px] lg:px-7">
          <button type="button" data-autofocus onClick={close} className="sr-only focus-visible:not-sr-only">Close menu</button>
          <nav aria-label="Menu" className="lg:grid lg:grid-cols-5 lg:gap-10 lg:px-2.5">
            <ul>{MAIN.map((l) => item(l, big))}</ul>
            {/* Phones: folding categories */}
            <div className="mt-6 lg:hidden">
              {FOLDERS.map((f) => (
                <details key={f.label} className="acc group/f">
                  <summary className={`${big} flex cursor-pointer list-none items-center justify-between tracking-[-0.03em] [&::-webkit-details-marker]:hidden`}>{f.label}<Icon name="plus" width={18} height={18} strokeWidth={1.2} className="transition-transform duration-300 group-open/f:rotate-45" /></summary>
                  <ul className="pb-2 pl-4">{f.links.map((l) => item(l, small))}{item({ href: f.all, label: "See all" }, `${small} italic`)}</ul>
                </details>
              ))}
            </div>
            {/* Desktop: one column per category */}
            {FOLDERS.map((f) => (
              <div key={f.label} className="max-lg:hidden">
                <p className="flex min-h-[33px] items-center text-[15px] font-semibold tracking-[-0.03em]">{f.label}</p>
                <ul className="mt-1.5">{f.links.map((l) => item(l, small))}{item({ href: f.all, label: "See all" }, `${small} italic`)}</ul>
              </div>
            ))}
            <ul className="mt-6 lg:mt-0">{ABOUT.map((l) => item(l, big))}</ul>
          </nav>

          <div className="mt-9 lg:mt-14 lg:flex lg:gap-[70px]">
            <div className="space-y-8 lg:w-[336px]">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[14px] font-semibold tracking-[-0.03em]">Order support</p>
                <div className="flex gap-2.5"><a href={telLink()} className={chip}><Icon name="phone" width={16} height={16} />Call</a><a href={waLink()} className={chip}><Icon name="chat" width={16} height={16} />Chat</a></div>
              </div>
              <div className="flex items-center justify-between gap-3">
                <p className="text-[14px] font-semibold tracking-[-0.03em]">Returns and exchanges</p>
                <a href={waLink("Hello ZAEYRA, I would like to request a return or exchange.")} className={chip}>Submit request</a>
              </div>
            </div>
            <div className="mt-8 lg:mt-0"><p className="text-[14px] font-semibold tracking-[-0.03em]">Help and support</p><ul className="mt-1.5">{HELP.map((l) => item(l, "min-h-touch text-[14px] lg:min-h-[22px] lg:text-[12.5px]"))}</ul></div>
          </div>
        </div>
      </div>
    </Overlay>
  );
}
