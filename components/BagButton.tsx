"use client";

import Link from "next/link";
import { Icon } from "./Icons";
import { useCart } from "./Providers";

export function BagButton({ tone = "ink" }: { tone?: "ink" | "light" }) {
  const { cart } = useCart();
  const n = cart?.count ?? 0;
  return (
    <Link href="/bag" aria-label={n ? `Bag, ${n} item${n > 1 ? "s" : ""}` : "Bag, empty"} className={`relative flex min-h-touch min-w-touch items-center justify-center ${tone === "light" ? "text-ivory" : "text-ink"}`}>
      <Icon name="bag" />
      {n > 0 && <span className="absolute right-1 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-burgundy px-1 text-[10px] font-medium text-ivory">{n}</span>}
    </Link>
  );
}
