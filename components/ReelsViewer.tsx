"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useUi } from "./Providers";
import { Overlay } from "./Overlay";
import { Icon } from "./Icons";
import { Price } from "./Price";

/** A story: a video when one is supplied in lib/home-content.ts, otherwise the piece's photograph. */
export interface ReelItem { slug: string; name: string; price: number; priceMax: number; image: string | null; video: string | null }

const PHOTO_SECONDS = 5;

/** Full-screen stories: progress bars on top, pause and close at the corner, tap an arrow to move on. */
export function ReelsViewer({ reels }: { reels: ReelItem[] }) {
  const { panel, setPanel } = useUi();
  const open = panel === "reels";
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [seconds, setSeconds] = useState(PHOTO_SECONDS);
  const close = () => setPanel(null);
  const go = (n: number) => { setSeconds(PHOTO_SECONDS); if (n >= reels.length) close(); else setI(Math.max(0, n)); };
  useEffect(() => { if (open) { setI(0); setSeconds(PHOTO_SECONDS); setPaused(matchMedia("(prefers-reduced-motion: reduce)").matches); } }, [open]);
  const r = reels[i];
  if (!r) return null;
  const round = "round h-11 w-11 bg-[#17120e]/70 text-white lg:h-9 lg:w-9";
  const arrow = "round absolute top-1/2 z-10 h-10 w-10 -translate-y-1/2 bg-[#f3eee6] text-z-ink";
  return (
    <Overlay open={open} label="ZAEYRA stories" onClose={close}>
      <div className="ov-dim absolute inset-0 flex items-center justify-center bg-[#0f0b08]/60 backdrop-blur-[24px]">
        <div className="absolute right-4 top-3 z-10 flex gap-2.5">
          <button type="button" aria-label={paused ? "Play" : "Pause"} onClick={() => setPaused(!paused)} className={round}><Icon name={paused ? "play" : "pause"} width={16} height={16} /></button>
          <button type="button" data-autofocus aria-label="Close stories" onClick={close} className={round}><Icon name="close" width={16} height={16} /></button>
        </div>
        <div className="relative h-[min(756px,82dvh)]" style={{ aspectRatio: "9 / 17" }}>
          <div aria-hidden className="absolute inset-x-0 -top-5 flex gap-1">
            {reels.map((x, n) => <span key={x.slug} className="h-[3px] flex-1 overflow-hidden rounded bg-white/35"><span key={n === i ? `on-${i}` : "off"} onAnimationEnd={() => go(i + 1)} className="block h-full origin-left bg-white" style={n === i ? { animation: `z-fill ${seconds}s linear both`, animationPlayState: paused || !open ? "paused" : "running" } : { transform: `scaleX(${n < i ? 1 : 0})` }} /></span>)}
          </div>
          <div className="relative h-full overflow-hidden rounded-[20px] bg-z-dark">
            {r.video
              ? <video key={r.video} src={r.video} poster={r.image ?? undefined} autoPlay muted playsInline ref={(v) => { if (v) { if (paused) v.pause(); else void v.play().catch(() => {}); } }} onLoadedMetadata={(e) => { if (Number.isFinite(e.currentTarget.duration)) setSeconds(e.currentTarget.duration); }} className="h-full w-full object-cover" />
              : r.image && <Image key={r.slug} src={r.image} alt={r.name} fill sizes="420px" className="z-kb object-cover" style={{ animationPlayState: paused ? "paused" : "running" }} />}
            <Link href={`/product/${r.slug}`} onClick={close} className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-[#0f0b08]/75 to-transparent px-4 pb-4 pt-20 text-white">
              <span><span className="block font-script text-[28px] leading-tight">{r.name}</span><Price amount={r.price} max={r.priceMax} className="text-[13px] !text-white" /></span>
              <span className="glass flex-none rounded-full px-4 py-2 text-[12px] font-semibold">Shop now</span>
            </Link>
          </div>
          {i > 0 && <button type="button" aria-label="Previous story" onClick={() => go(i - 1)} className={`${arrow} left-2 lg:-left-[58px]`}><Icon name="back" width={18} height={18} /></button>}
          {i < reels.length - 1 && <button type="button" aria-label="Next story" onClick={() => go(i + 1)} className={`${arrow} right-2 lg:-right-[58px]`}><Icon name="back" width={18} height={18} className="rotate-180" /></button>}
        </div>
      </div>
    </Overlay>
  );
}
