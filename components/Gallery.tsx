"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { WooImage } from "@/lib/woo/types";
import { ImagePlaceholder } from "./ProductImage";
import { Icon } from "./Icons";
import { PhotoPreview } from "./PhotoPreview";
import { GALLERY_SIZES } from "./PreloadLink";

/** Swipeable gallery (CSS scroll-snap) with a 1/n counter. `focusId` scrolls to a given image id. */
export function Gallery({ images, name, focusId }: { images: WooImage[]; name: string; focusId?: number | null }) {
  const ref = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!focusId || !ref.current) return;
    const i = images.findIndex((im) => im.id === focusId);
    if (i >= 0) ref.current.scrollTo({ left: i * ref.current.clientWidth, behavior: "auto" });
  }, [focusId, images]);

  const go = (d: number) => { const el = ref.current; if (el) el.scrollBy({ left: d * el.clientWidth, behavior: "smooth" }); };

  if (images.length === 0) return <div className="aspect-[4/5]"><ImagePlaceholder /></div>;
  return (
    <div className="relative">
      <ul ref={ref} aria-label={`${name} photographs`} tabIndex={0}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="scrollx flex aspect-[4/5] snap-x snap-mandatory overflow-x-auto bg-stone">
        {images.map((im, i) => (
          <li key={im.id} className="relative h-full w-full shrink-0 snap-center overflow-hidden" aria-label={`Photo ${i + 1} of ${images.length}`}>
            <PhotoPreview src={im.src} />
            <Image src={im.src} alt={im.alt || `${name}, view ${i + 1}`} fill priority={i === 0} loading={i === 0 ? undefined : "eager"} sizes={GALLERY_SIZES} className="object-cover" />
          </li>
        ))}
      </ul>
      {images.length > 1 && (
        <div className="absolute inset-y-0 left-0 right-0 hidden items-center justify-between px-3 md:flex pointer-events-none">
          <button type="button" aria-label="Previous photo" onClick={() => go(-1)} className="pointer-events-auto flex min-h-touch min-w-touch items-center justify-center bg-ivory/90"><Icon name="back" /></button>
          <button type="button" aria-label="Next photo" onClick={() => go(1)} className="pointer-events-auto flex min-h-touch min-w-touch items-center justify-center bg-ivory/90"><Icon name="back" className="rotate-180" /></button>
        </div>
      )}
      {images.length > 1 && <p className="absolute bottom-3 right-3 bg-ivory/90 px-2.5 py-1 text-[12px] tabular-nums" aria-live="polite">{index + 1}/{images.length}</p>}
    </div>
  );
}
