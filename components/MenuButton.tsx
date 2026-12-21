"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icons";

export function MenuButton({ links, tone = "ink" }: { links: { href: string; label: string }[]; tone?: "ink" | "light" }) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button type="button" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}
        className={`flex min-h-touch min-w-touch items-center justify-center ${tone === "light" ? "text-ivory" : "text-ink"}`}>
        <Icon name="menu" />
      </button>
      {open && (
        <div role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-50 mx-auto max-w-[430px] bg-ivory text-ink">
          <div className="flex items-center justify-between px-2">
            <button ref={closeRef} type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="flex min-h-touch min-w-touch items-center justify-center"><Icon name="close" /></button>
            <span className="font-serif text-xl tracking-[0.3em]">ZAEYRA</span>
            <span className="w-11" />
          </div>
          <nav aria-label="Menu" className="px-gutter pt-6">
            <ul>
              {links.map((l) => (
                <li key={l.href} className="border-b border-hairline">
                  <Link href={l.href} onClick={() => setOpen(false)} className="flex min-h-[56px] items-center font-serif text-[28px]">{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}
    </>
  );
}
