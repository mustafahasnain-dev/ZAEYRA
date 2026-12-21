"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icons";
import { TABS } from "@/lib/site";

const HIDDEN = [/^\/$/, /^\/product\//, /^\/checkout/, /^\/order-confirmed/];

export function TabBar() {
  const path = usePathname();
  if (HIDDEN.some((r) => r.test(path))) return null;
  return (
    <nav aria-label="Primary" className="pointer-events-none fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-[430px] md:hidden justify-center px-gutter pb-[max(12px,env(safe-area-inset-bottom))]">
      <ul className="pointer-events-auto flex w-full items-center justify-between rounded-full border border-hairline bg-ivory/95 px-2 py-1 backdrop-blur">
        {TABS.map((t) => {
          const active = path === t.href || (t.href !== "/home" && path.startsWith(t.href)) || (t.href === "/shop" && path.startsWith("/shop"));
          return (
            <li key={t.href}>
              <Link href={t.href} aria-current={active ? "page" : undefined} aria-label={t.label}
                className={`flex min-h-touch min-w-[58px] flex-col items-center justify-center gap-0.5 rounded-full px-3 ${active ? "bg-burgundy text-ivory" : "text-taupe"}`}>
                <Icon name={t.icon} width={20} height={20} />
                <span className="text-[10px] tracking-wide">{t.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
