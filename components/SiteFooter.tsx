"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CARE_LINKS, CONTACT, NAV, SHOW_PLACEHOLDERS } from "@/lib/home-content";

type L = { href: string; label: string };
const SHOP = NAV.slice(0, 4);
const BRAND: L[] = [{ href: "/#craft", label: "Our story" }, { href: "/#contact", label: "Contact" }];
// Phone order from the design: two columns, read row by row.
const PHONE: L[] = [SHOP[0], BRAND[0], SHOP[1], CARE_LINKS[0], SHOP[2], CARE_LINKS[2], SHOP[3], CARE_LINKS[3]];

function Column({ title, links }: { title: string; links: L[] }) {
  return (
    <div>
      <h2 className="mb-2.5 !font-jost text-[12px] !font-normal uppercase tracking-[0.2em] text-z-accentd">{title}</h2>
      <ul>{links.map((l) => <li key={l.label}><Link href={l.href} className="flex h-10 items-center text-[15px] hover:text-z-dink">{l.label}</Link></li>)}</ul>
    </div>
  );
}

export function SiteFooter() {
  const path = usePathname();
  if (/^\/(checkout|order-confirmed)/.test(path)) return null;
  // These pages pin an action bar to the bottom on phones; keep the footer clear of it.
  const pinned = /^\/(product|bag)/.test(path);
  const address = CONTACT.address ?? (SHOW_PLACEHOLDERS ? "[YOUR ADDRESS / CITY]" : "");

  return (
    <footer className={`z bg-z-dark text-z-dmuted ${pinned ? "pb-28 md:pb-0" : ""}`}>
      <div className="mx-auto max-w-[1320px] px-6 pb-9 pt-12 lg:px-10 lg:pb-10 lg:pt-[72px]">
        <div className="lg:grid lg:grid-cols-[2fr_1fr_1fr_1fr] lg:gap-12">
          <div className="mb-7 flex items-center gap-4 lg:mb-0 lg:items-start lg:gap-5">
            <span aria-hidden className="flex h-11 w-11 flex-none items-center justify-center rounded-full border border-dashed border-z-accentd font-serif text-[24px] text-z-accentd lg:h-14 lg:w-14 lg:text-[30px]">Z</span>
            <span className="font-serif text-[30px] tracking-[0.34em] text-z-dink lg:text-[38px]">ZAEYRA</span>
          </div>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-[15px] lg:hidden">
            {PHONE.map((l) => <li key={l.label}><Link href={l.href} className="flex h-11 items-center">{l.label}</Link></li>)}
          </ul>
          <div className="hidden lg:contents">
            <Column title="Shop" links={SHOP} />
            <Column title="Care" links={CARE_LINKS} />
            <Column title="ZAEYRA" links={BRAND} />
          </div>
        </div>
        <p className="mt-8 border-t border-dashed border-[#5a4a3c] pt-5 text-[13px] leading-relaxed lg:mt-14 lg:pt-6">© ZAEYRA. {address}</p>
      </div>
    </footer>
  );
}
