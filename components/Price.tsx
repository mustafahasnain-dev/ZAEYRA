import { formatPKR } from "@/lib/format";

export function Price({ amount, max, className = "" }: { amount: number; max?: number; className?: string }) {
  if (!amount) return <span className={`text-taupe ${className}`}>Price on request</span>;
  return <span className={`tabular-nums ${className}`}>{max && max > amount ? "From " : ""}{formatPKR(amount)}</span>;
}
