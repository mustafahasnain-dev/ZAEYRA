"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CONTACT, telLink, waLink } from "@/lib/home-content";
import { Reveal } from "./Motion";

const COLUMNS = [
  { title: "Connect with us", links: [{ href: telLink(), label: "Call" }, { href: waLink(), label: "Text (WhatsApp)" }, { href: "/help#contact", label: "Contact" }] },
  { title: "Order support", links: [{ href: waLink("Hello ZAEYRA, I would like to request a return or exchange."), label: "Request a return or exchange" }, { href: "/help#returns", label: "Returns" }, { href: "/help#delivery", label: "Delivery" }, { href: "/help#care", label: "Care and repairs" }] },
  { title: "ZAEYRA", links: [{ href: "/help#craft", label: "Our story" }, { href: "/shop/all", label: "Shop all" }, { href: "/shop/gifts", label: "Gifts" }] },
];

/** The Z turning slowly in space: stacked copies give the letter its thickness. */
function SpinningZ() {
  return (
    <div aria-hidden className="flex h-[150px] w-[150px] items-center justify-center [perspective:700px]">
      <div className="z-spin3d relative h-[130px] w-[90px] [transform-style:preserve-3d]">
        {Array.from({ length: 9 }, (_, i) => <span key={i} className="absolute inset-0 flex items-center justify-center font-serif text-[150px] font-semibold leading-none" style={{ transform: `translateZ(${i * 1.5 - 6}px)`, color: i === 0 || i === 8 ? "#ede5d8" : "#b59f86" }}>Z</span>)}
      </div>
    </div>
  );
}

export function SiteFooter() {
  const path = usePathname();
  if (/^\/(checkout|order-confirmed)/.test(path)) return null;
  return (
    <footer className="mt-5 rounded-t-[30px] bg-z-dark text-[#ede5d8]">
      <Reveal className="px-6 pb-[110px] pt-9 lg:px-10 lg:pb-6 lg:pt-14">
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 lg:grid-cols-[repeat(3,minmax(140px,1fr))_minmax(200px,1.4fr)]">
          {COLUMNS.map((c, i) => (
            <div key={c.title} className={i === 2 ? "max-lg:col-span-2" : ""}>
              <h2 className="mb-2 font-sans text-[14px] font-semibold">{c.title}</h2>
              <ul>{c.links.map((l) => <li key={l.label}><Link href={l.href} className="flex min-h-[36px] items-center text-[13px] font-medium leading-[1.2] transition-opacity hover:opacity-75 lg:min-h-[29px] lg:text-[12px]">{l.label}</Link></li>)}
                {i === 2 && CONTACT.address && <li className="pt-2 text-[12px]">Address: {CONTACT.address}</li>}</ul>
            </div>
          ))}
          <div className="flex justify-center max-lg:col-span-2 lg:justify-end lg:pr-10"><SpinningZ /></div>
        </div>
        <p className="mt-6 text-[11px] opacity-75 lg:mt-1 lg:pr-16 lg:text-right">© {new Date().getFullYear()} ZAEYRA. All rights reserved.</p>
      </Reveal>
    </footer>
  );
}
