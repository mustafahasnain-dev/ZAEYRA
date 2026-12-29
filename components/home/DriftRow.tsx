"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Card } from "./Sections";
import { Icon } from "../Icons";

const PX_PER_SECOND = 36;

/** Endless row that drifts sideways by itself, can be dragged, and steps one picture at a time with its arrows. */
export function DriftRow({ cards }: { cards: Card[] }) {
  const track = useRef<HTMLUListElement>(null);
  const s = useRef({ x: 0, jump: 0, drag: null as null | { at: number; moved: number }, still: false });

  useEffect(() => {
    const el = track.current!;
    s.current.still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0, last = performance.now(), seen = true;
    const tick = (now: number) => {
      const dt = Math.min(50, now - last) / 1000;
      last = now;
      const c = s.current;
      if (!c.drag) {
        const ease = c.jump * Math.min(1, dt * 8);
        c.jump = Math.abs(c.jump) < 0.5 ? 0 : c.jump - ease;
        c.x += ease + (c.still || c.jump ? 0 : PX_PER_SECOND * dt);
      }
      const loop = el.scrollWidth / 2;
      if (loop) c.x = ((c.x % loop) + loop) % loop;
      el.style.transform = `translate3d(${-c.x}px,0,0)`;
      if (seen) frame = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; cancelAnimationFrame(frame); if (seen) { last = performance.now(); frame = requestAnimationFrame(tick); } });
    io.observe(el.parentElement!);
    return () => { io.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  const step = (d: number) => { const li = track.current?.children[1] as HTMLElement | undefined; if (li) s.current.jump += d * li.offsetWidth; };
  const arrow = "round absolute top-1/2 z-[3] h-12 w-12 -translate-y-1/2 border border-white/50 bg-white/40 text-z-ink shadow-[0_4px_16px_rgba(26,21,17,.1)] backdrop-blur-md max-md:hidden";
  return (
    <div className="relative overflow-hidden rounded-[20px]">
      <ul ref={track} className="flex w-max cursor-grab touch-pan-y select-none active:cursor-grabbing"
        onPointerDown={(e) => { if (e.button === 0) s.current.drag = { at: e.clientX, moved: 0 }; }}
        onPointerMove={(e) => { const d = s.current.drag; if (!d) return; const by = d.at - e.clientX; if (!d.moved && Math.abs(by) < 4) return; if (!d.moved) e.currentTarget.setPointerCapture(e.pointerId); d.moved += Math.abs(by); d.at = e.clientX; s.current.x += by; s.current.jump = 0; }}
        onPointerUp={() => { const d = s.current.drag; setTimeout(() => { if (s.current.drag === d) s.current.drag = null; }, 0); }}
        onPointerCancel={() => { s.current.drag = null; }}
        onClickCapture={(e) => { if (s.current.drag?.moved) { e.preventDefault(); e.stopPropagation(); } }}
        onDragStart={(e) => e.preventDefault()}>
        {[...cards, ...cards].map((c, i) => (
          <li key={i} aria-hidden={i >= cards.length} className="veil-host w-[60vw] flex-none pr-1.5 md:w-[calc((100vw-46px)/4)] md:pr-2.5">
            <Link href={c.href} tabIndex={i >= cards.length ? -1 : undefined} aria-label={c.title} className="veil relative block aspect-[5/7] overflow-hidden rounded-[20px] bg-z-ta1 md:aspect-[3/4]">
              {c.photo && <Image src={c.photo.src} alt={c.photo.alt} fill draggable={false} sizes="(min-width: 768px) 25vw, 60vw" className="object-cover" />}
            </Link>
          </li>
        ))}
      </ul>
      <button type="button" aria-label="Previous picture" onClick={() => step(-1)} className={`${arrow} left-2.5`}><Icon name="arrow" width={20} height={20} className="rotate-180" /></button>
      <button type="button" aria-label="Next picture" onClick={() => step(1)} className={`${arrow} right-2.5`}><Icon name="arrow" width={20} height={20} /></button>
    </div>
  );
}
