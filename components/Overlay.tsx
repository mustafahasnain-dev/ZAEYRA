"use client";

import { useEffect, useRef } from "react";
import { usePresence } from "./Motion";

/**
 * Full-screen layer with Escape to close, focus containment, focus return and page scroll lock. It stays mounted
 * while closing; children animate with the `ov-*` classes in globals.css, which follow its data-on attribute.
 */
export function Overlay({ open, label, onClose, exitMs = 300, className = "", children }: { open: boolean; label: string; onClose: () => void; exitMs?: number; className?: string; children: React.ReactNode }) {
  const { mounted, on } = usePresence(open, exitMs);
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (!open || !mounted) return;
    const before = document.activeElement as HTMLElement | null;
    const root = ref.current!;
    const items = () => [...root.querySelectorAll<HTMLElement>("a[href],button:not([disabled]),input,summary,video[controls]")].filter((e) => e.offsetParent !== null && e.tabIndex >= 0);
    (root.querySelector<HTMLElement>("[data-autofocus]") ?? items()[0])?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close.current();
      if (e.key !== "Tab") return;
      const list = items();
      if (!list.length) return;
      const first = list[0], last = list[list.length - 1];
      const inside = root.contains(document.activeElement);
      if (e.shiftKey && (document.activeElement === first || !inside)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || !inside)) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; before?.focus?.({ preventScroll: true }); };
  }, [open, mounted]);

  if (!mounted) return null;
  return <div ref={ref} role="dialog" aria-modal="true" aria-label={label} data-on={on} className={`ov z fixed inset-0 z-[60] ${className}`}>{children}</div>;
}

/** Dark backdrop that closes the layer when pressed. */
export function Dim({ onClose, label }: { onClose: () => void; label: string }) {
  return <button type="button" aria-label={label} tabIndex={-1} onClick={onClose} className="ov-dim absolute inset-0 cursor-default bg-[#0f0b08]/50" />;
}
