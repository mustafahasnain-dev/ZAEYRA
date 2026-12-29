"use client";

import Link from "next/link";
import { useUi, useWishlist } from "./Providers";
import { Dim, Overlay } from "./Overlay";
import { CLOSE, SHEET } from "./BagDrawer";
import { Icon } from "./Icons";
import { ProductImage } from "./ProductImage";
import { Price } from "./Price";

export function SavedDrawer() {
  const { panel, setPanel } = useUi();
  const { items, persistent, remove } = useWishlist();
  const close = () => setPanel(null);
  return (
    <Overlay open={panel === "saved"} label="Saved pieces" onClose={close}>
      <Dim onClose={close} label="Close saved pieces" />
      <div className={SHEET}>
        <div className="flex flex-none items-center justify-between border-b border-z-ink/15 px-6 py-4"><h2 className="font-sans text-[18px] tracking-[-0.03em] text-z-accent">Saved</h2><button type="button" data-autofocus aria-label="Close saved pieces" onClick={close} className={CLOSE}><Icon name="close" width={16} height={16} /></button></div>
        <div className="no-bar min-h-0 flex-1 overflow-y-auto p-6">
          {!persistent && <p role="status" className="mb-4 text-[13px] text-z-muted">Saving is unavailable in this browser, so your list will clear when you close the page.</p>}
          {items.length === 0 ? (
            <div className="pt-4 text-center"><p className="text-[13px] text-z-muted">Nothing saved yet. Tap the heart on a piece to keep it here.</p><button type="button" onClick={close} className="pill mt-5 h-10 px-6 text-[14px]">Continue shopping</button></div>
          ) : (
            <ul className="space-y-2.5">
              {items.map((i) => (
                <li key={i.id} className="flex gap-3 rounded-[20px] border border-z-line bg-white/75 p-[3px]">
                  <Link href={`/product/${i.slug}`} onClick={close} className="h-[104px] w-[78px] flex-none overflow-hidden rounded-[16px]"><ProductImage image={i.image ? { id: i.id, src: i.image.src, thumbnail: i.image.src, alt: i.image.alt } : null} name={i.name} sizes="78px" /></Link>
                  <Link href={`/product/${i.slug}`} onClick={close} className="min-w-0 flex-1 pt-3.5 text-[14px] leading-[1.25]">{i.name}<Price amount={i.price} max={i.priceMax} className="mt-1 block text-[13px] text-z-accent" /></Link>
                  <button type="button" onClick={() => remove(i.id)} aria-label={`Remove ${i.name} from saved`} className="flex h-11 w-11 items-center justify-center self-end text-z-muted"><Icon name="trash" width={17} height={17} /></button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Overlay>
  );
}
