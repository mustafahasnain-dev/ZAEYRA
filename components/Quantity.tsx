"use client";
import { Icon } from "./Icons";

export function Quantity({ value, onChange, min = 1, max = 10, label = "Quantity", disabled = false }: {
  value: number; onChange: (n: number) => void; min?: number; max?: number; label?: string; disabled?: boolean;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex items-center border border-hairline">
      <button type="button" aria-label="Decrease quantity" disabled={disabled || value <= min} onClick={() => onChange(value - 1)} className="flex min-h-touch min-w-touch items-center justify-center disabled:opacity-30"><Icon name="minus" width={16} height={16} /></button>
      <output aria-live="polite" className="min-w-8 text-center tabular-nums">{value}</output>
      <button type="button" aria-label="Increase quantity" disabled={disabled || value >= max} onClick={() => onChange(value + 1)} className="flex min-h-touch min-w-touch items-center justify-center disabled:opacity-30"><Icon name="plus" width={16} height={16} /></button>
    </div>
  );
}
