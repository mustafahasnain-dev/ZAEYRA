"use client";

import { useState } from "react";
import type { VariantOption } from "@/lib/woo/types";
import { Dim, Overlay } from "./Overlay";
import { CLOSE } from "./BagDrawer";
import { Icon } from "./Icons";
import { SlidingTabs } from "./Motion";

/** "What's my size?" for pieces sold by length. The table is worked out from the sizes on sale. */
export function SizeGuide({ option }: { option: VariantOption }) {
  const [open, setOpen] = useState(false);
  const [unit, setUnit] = useState(0);
  const sizes = option.terms.map((t) => ({ name: t.name, cm: parseFloat(t.name) })).filter((s) => s.cm > 0);
  if (!sizes.length) return null;
  const close = () => setOpen(false);
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className="glass relative rounded-full px-3 py-[5px] text-[12px] font-semibold leading-[16px] after:absolute after:-inset-2">What’s my size?</button>
      <Overlay open={open} label="Size guide" onClose={close}>
        <Dim onClose={close} label="Close size guide" />
        <div className="ov-pop absolute inset-x-3 bottom-3 rounded-[16px] bg-z-bg p-4 text-z-ink shadow-[0_12px_40px_rgba(15,11,8,.3)] sm:bottom-auto sm:left-6 sm:right-auto sm:top-[84px] sm:w-[345px]">
          <div className="mb-3 flex items-center justify-between gap-3"><h2 className="font-sans text-[14px] font-medium">Belt length</h2><div className="flex items-center gap-3"><SlidingTabs label="Units" tabs={["Inches", "CM"]} value={unit} onChange={setUnit} className="!p-0.5 [&_button]:!px-3 [&_button]:!py-1 [&_button]:!text-[11px] [&>span]:!inset-y-0.5" /><button type="button" data-autofocus aria-label="Close size guide" onClick={close} className={CLOSE}><Icon name="close" width={16} height={16} /></button></div></div>
          <table className="w-full text-center text-[13px]">
            <thead><tr className="bg-z-alt"><th scope="col" className="py-2.5 font-medium">Size</th><th scope="col" className="font-medium">Length</th></tr></thead>
            <tbody>{sizes.map((s) => <tr key={s.name} className="border-b border-z-line"><td className="py-2.5">{s.name}</td><td className="tabular-nums">{unit ? `${s.cm} cm` : `${(s.cm / 2.54).toFixed(1)} in`}</td></tr>)}</tbody>
          </table>
          <p className="mt-3 text-[12px] leading-[1.5] text-z-muted">Measure a belt that fits you, from the fold at the buckle to the hole you use, and choose the nearest size.</p>
        </div>
      </Overlay>
    </>
  );
}
