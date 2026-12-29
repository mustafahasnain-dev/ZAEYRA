"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { WooImage } from "@/lib/woo/types";
import { Icon } from "./Icons";
import { GALLERY_SIZES } from "./PreloadLink";
import { ImagePlaceholder } from "./ProductImage";

/** Product photos: cross-fade by dot, arrow or swipe, and press to zoom in where you pressed. `focusId` shows a given photo. */
export function ProductGallery({ images, name, focusId, children }: { images: WooImage[]; name: string; focusId?: number | null; children?: React.ReactNode }) {
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState<string | null>(null);
  const touch = useRef<number | null>(null);
  const swiped = useRef(false);
  useEffect(() => { const n = images.findIndex((im) => im.id === focusId); if (n >= 0) { setI(n); setZoom(null); } }, [focusId, images]);
  const many = images.length > 1;
  const step = (d: number) => { setZoom(null); setI((n) => (n + d + images.length) % images.length); };
  const at = (e: React.MouseEvent) => { const r = e.currentTarget.getBoundingClientRect(); return `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`; };
  const arrow = "round absolute top-1/2 z-[2] h-10 w-10 -translate-y-1/2 bg-white/50 text-z-ink backdrop-blur-md hover:bg-white max-lg:hidden";

  return (
    <div className="relative h-full overflow-hidden rounded-[24px] bg-stone">
      {images.length === 0 ? <ImagePlaceholder /> : (
        <button type="button" aria-label={zoom ? "Zoom out" : `Zoom in on ${name}`} aria-pressed={!!zoom}
          onClick={(e) => { if (swiped.current) { swiped.current = false; return; } setZoom(zoom ? null : e.detail ? at(e) : "50% 50%"); }}
          onMouseMove={(e) => { if (zoom && matchMedia("(hover: hover)").matches) setZoom(at(e)); }} onMouseLeave={() => setZoom(null)}
          onTouchStart={(e) => { swiped.current = false; touch.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - (touch.current ?? 0); if (many && !zoom && Math.abs(d) > 30) { swiped.current = true; step(d < 0 ? 1 : -1); } }}
          className={`absolute inset-0 overflow-hidden ${zoom ? "cursor-zoom-out" : "cursor-zoom-in"}`}>
          {images.map((im, n) => <Image key={im.id} src={im.src} alt={n === i ? im.alt || `${name}, view ${n + 1}` : ""} fill priority={n === 0} sizes={GALLERY_SIZES} className={`object-cover transition-[opacity,transform] duration-300 ${n === i ? "opacity-100" : "opacity-0"}`} style={n === i && zoom ? { transform: "scale(2.2)", transformOrigin: zoom } : undefined} />)}
        </button>
      )}
      {many && (
        <>
          <button type="button" aria-label="Previous photo" onClick={() => step(-1)} className={`${arrow} left-3.5`}><Icon name="back" width={18} height={18} /></button>
          <button type="button" aria-label="Next photo" onClick={() => step(1)} className={`${arrow} right-3.5`}><Icon name="back" width={18} height={18} className="rotate-180" /></button>
          <div className="absolute inset-x-0 bottom-1.5 z-[2] flex justify-center">{images.map((im, n) => <button key={im.id} type="button" aria-label={`Photo ${n + 1}`} aria-current={n === i} onClick={() => { setZoom(null); setI(n); }} className="flex h-8 w-6 items-center justify-center"><span className={`h-2 w-2 rounded-full transition-transform ${n === i ? "scale-125 bg-z-accent" : "bg-z-ink/30"}`} /></button>)}</div>
        </>
      )}
      {children}
    </div>
  );
}
