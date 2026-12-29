"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icons";
import { useUi } from "./Providers";
import { waLink } from "@/lib/home-content";

/** Floating glass navigation on phones and tablets; a round chat button on desktop. */
export function BottomBar() {
  const path = usePathname();
  const { panel, setPanel } = useUi();
  // These pages pin their own action button to the bottom.
  if (/^\/(bag|checkout|order-confirmed)/.test(path)) return null;
  const cls = (on: boolean) => `flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-300 ${on ? "bg-z-accent" : ""}`;
  const icon = { width: 22, height: 22 };
  return (
    <>
      <nav aria-label="Quick links" className="glass fixed inset-x-4 bottom-[max(16px,env(safe-area-inset-bottom))] z-40 mx-auto max-w-[420px] rounded-full p-1.5 lg:hidden">
        <ul className="flex items-center justify-between px-1">
          <li><Link href="/" aria-label="Home" aria-current={path === "/" ? "page" : undefined} className={cls(path === "/" && !panel)}><Icon name="home" {...icon} /></Link></li>
          <li><button type="button" aria-haspopup="dialog" aria-label="Search" onClick={() => setPanel("search")} className={cls(panel === "search" || path === "/search")}><Icon name="search" {...icon} /></button></li>
          <li><button type="button" aria-haspopup="dialog" aria-label="Saved pieces" onClick={() => setPanel("saved")} className={cls(panel === "saved" || path === "/saved")}><Icon name="heart" {...icon} /></button></li>
          <li><Link href="/account" aria-label="Account" aria-current={path === "/account" ? "page" : undefined} className={cls(path === "/account")}><Icon name="user" {...icon} /></Link></li>
          <li><a href={waLink()} aria-label="Chat on WhatsApp" className={cls(false)}><Icon name="chat" {...icon} /></a></li>
        </ul>
      </nav>
      <a href={waLink()} aria-label="Chat on WhatsApp" className="ring-spin !fixed bottom-6 right-7 z-40 h-10 w-10 max-lg:!hidden"><span className="flex h-full w-full items-center justify-center rounded-full bg-[#f3eee6] text-z-accent"><Icon name="chat" width={17} height={17} /></span></a>
    </>
  );
}
