import type { ProductDetail } from "@/lib/woo/types";
import { swatchFor } from "@/lib/site";
import { isColour, type Variant } from "./useVariant";

/** Round glass buttons for sizes, colour dots for leathers. */
export function OptionPicker({ product, v }: { product: ProductDetail; v: Variant }) {
  return product.options.map((o) => (
    <fieldset key={o.name} className="mt-4">
      <legend className="text-[13px] text-z-ink">{isColour(o.name) ? "Colour" : o.name}{v.selected[o.name] && <span className="ml-2 text-z-muted">{o.terms.find((t) => t.slug === v.selected[o.name])?.name}</span>}</legend>
      <div className="mt-2 flex flex-wrap gap-3">
        {o.terms.map((t) => {
          const ok = v.available(o.name, t.slug);
          const on = v.selected[o.name] === t.slug;
          const pick = () => v.choose(o.name, t.slug);
          return isColour(o.name) ? (
            <button key={t.slug} type="button" aria-pressed={on} aria-label={`${t.name}${ok ? "" : ", unavailable"}`} disabled={!ok} onClick={pick} className={`round h-11 w-11 border p-1 transition-colors disabled:opacity-30 ${on ? "border-z-accent" : "border-transparent"}`}>
              <span className="h-full w-full rounded-full" style={{ background: swatchFor(t.name) }} />
            </button>
          ) : (
            <button key={t.slug} type="button" aria-pressed={on} disabled={!ok} onClick={pick} className={`round h-11 min-w-[44px] px-3 text-[12px] font-semibold disabled:line-through disabled:opacity-40 ${on ? "bg-z-accent text-white" : "glass"}`}>
              {t.name}{!ok && <span className="sr-only"> (out of stock)</span>}
            </button>
          );
        })}
      </div>
    </fieldset>
  ));
}
