"use client";

import { useEffect, useRef } from "react";

/** Full-screen layer with Escape to close, focus containment, focus return and page scroll lock. */
export function Overlay({ label, onClose, className = "", children }: { label: string; onClose: () => void; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const root = ref.current!;
    const items = () => [...root.querySelectorAll<HTMLElement>("a[href],button:not([disabled]),video[controls]")].filter((e) => e.offsetParent !== null && e.tabIndex >= 0);
    (root.querySelector<HTMLElement>("[data-autofocus]") ?? items()[0])?.focus();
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
  }, []);

  return <div ref={ref} role="dialog" aria-modal="true" aria-label={label} className={`z fixed inset-0 z-[60] ${className}`}>{children}</div>;
}
