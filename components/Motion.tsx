"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Fades and lifts its content in the first time it scrolls into view. Content is visible in the server HTML and is
 * only hidden once the browser confirms it is still below the fold, so nothing depends on JavaScript to be readable.
 */
export function Reveal({ children, order = 0, className = "", as: Tag = "div", ...rest }: { children: React.ReactNode; order?: number; className?: string; as?: "div" | "li" | "section" | "ul" } & Omit<React.HTMLAttributes<HTMLElement>, "className" | "children">) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"" | "rv-off" | "rv-in">("");
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return setState("rv-off");
      setState((s) => (s === "rv-off" ? "rv-in" : s));
      io.disconnect();
    }, { rootMargin: "0px 0px -50px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const props = { ...rest, ref, className: `${state} ${className}`, style: { ...rest.style, "--i": order } as React.CSSProperties };
  // The union of tag names has no single ref type, so the element is created through a plain component type.
  const El = Tag as React.ElementType;
  return <El {...props}>{children}</El>;
}

/** Keeps a panel mounted while it animates out. `on` drives the CSS transition. */
export function usePresence(open: boolean, exitMs = 300) {
  const [mounted, setMounted] = useState(open);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (open) { setMounted(true); const t = setTimeout(() => setOn(true), 20); return () => clearTimeout(t); }
    setOn(false);
    const t = setTimeout(() => setMounted(false), exitMs);
    return () => clearTimeout(t);
  }, [open, exitMs]);
  return { mounted: mounted || open, on: on && open };
}

/** Segmented control: a pill slides to the chosen tab, and can be dragged there. */
export function SlidingTabs({ tabs, value, onChange, label, className = "" }: { tabs: string[]; value: number; onChange: (i: number) => void; label: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState({ x: 0, w: 0 });
  const [drag, setDrag] = useState<number | null>(null);
  const start = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const swallow = useRef(false);
  const items = () => [...box.current!.querySelectorAll<HTMLElement>("button")];

  useEffect(() => {
    const el = box.current!;
    const sync = () => { const t = items()[value]; if (t) setPill({ x: t.offsetLeft, w: t.offsetWidth }); };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [value]);

  function finish() {
    const s = start.current;
    start.current = null;
    if (!s?.moved || drag === null) return setDrag(null);
    const centre = drag + pill.w / 2;
    const mids = items().map((t) => Math.abs(t.offsetLeft + t.offsetWidth / 2 - centre));
    swallow.current = true;
    setTimeout(() => { swallow.current = false; }, 0);
    setDrag(null);
    onChange(mids.indexOf(Math.min(...mids)));
  }

  return (
    <div ref={box} role="group" aria-label={label} className={`glass relative flex w-fit touch-pan-y select-none rounded-full p-1.5 ${className}`}
      onPointerDown={(e) => { if (items()[value]?.contains(e.target as Node)) start.current = { x: e.clientX, left: pill.x, moved: false }; }}
      onPointerMove={(e) => {
        const s = start.current;
        if (!s) return;
        const d = e.clientX - s.x;
        if (!s.moved && Math.abs(d) < 4) return;
        if (!s.moved) { s.moved = true; e.currentTarget.setPointerCapture(e.pointerId); }
        const all = items(), last = all[all.length - 1];
        setDrag(Math.max(all[0].offsetLeft, Math.min(last.offsetLeft + last.offsetWidth - pill.w, s.left + d)));
      }}
      onPointerUp={finish} onPointerCancel={finish}
      onClickCapture={(e) => { if (swallow.current) { e.preventDefault(); e.stopPropagation(); } }}>
      <span aria-hidden className={`absolute bottom-1.5 left-0 top-1.5 rounded-full bg-z-accent ${drag === null ? "transition-[transform,width] duration-[350ms] ease-[cubic-bezier(.65,0,.35,1)]" : ""}`} style={{ width: pill.w, transform: `translateX(${drag ?? pill.x}px)` }} />
      {tabs.map((t, i) => <button key={t} type="button" aria-pressed={i === value} onClick={() => onChange(i)} className="relative whitespace-nowrap rounded-full px-[18px] py-2.5 text-[13px] font-semibold leading-[17px] text-white">{t}</button>)}
    </div>
  );
}
