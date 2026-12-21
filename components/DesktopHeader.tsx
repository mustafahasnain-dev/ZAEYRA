"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BagButton } from "./BagButton";
import { useWishlist } from "./Providers";
import { TABS } from "@/lib/site";

/** Top navigation for md+ screens. Phones use the floating tab bar instead. */
export function DesktopHeader() {
  const path = usePathname();
  const { items } = useWishlist();
  if (path === "/") return null;
  return (
    <header className="sticky top-0 z-40 hidden border-b border-hairline bg-ivory/95 backdrop-blur md:block">
      <div className="flex h-[72px] items-center justify-between px-gutter">
        <Link href="/home" className="font-serif text-[26px] tracking-[0.4em]" aria-label="ZAEYRA home">ZAEYRA</Link>
        <nav aria-label="Primary" className="flex items-center gap-8">
          {TABS.map((t) => {
            const active = path === t.href || (t.href !== "/home" && path.startsWith(t.href));
            return (
              <Link key={t.href} href={t.href} aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-touch items-center border-b-2 text-[13px] uppercase tracking-[0.14em] ${active ? "border-burgundy text-burgundy" : "border-transparent text-ink hover:text-burgundy"}`}>
                {t.label}{t.href === "/saved" && items.length > 0 && <span className="ml-1.5 text-taupe">({items.length})</span>}
              </Link>
            );
          })}
          <BagButton />
        </nav>
      </div>
    </header>
  );
}
