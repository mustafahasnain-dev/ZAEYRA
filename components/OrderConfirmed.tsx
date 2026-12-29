"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "./Icons";
import { EmptyState } from "./States";
import { formatPKR } from "@/lib/format";
import { PAYMENT_LABELS, SNAPSHOT_KEY, type OrderSnapshot } from "@/lib/checkout";

/** Screen 8 — Order confirmed. Reads the summary saved when the order was placed. */
export function OrderConfirmed() {
  const [snap, setSnap] = useState<OrderSnapshot | null | undefined>(undefined);
  useEffect(() => {
    try { const raw = sessionStorage.getItem(SNAPSHOT_KEY); setSnap(raw ? (JSON.parse(raw) as OrderSnapshot) : null); } catch { setSnap(null); }
  }, []);
  if (snap === undefined) return <div className="mx-gutter h-40 animate-pulse bg-stone" aria-busy="true" />;
  if (snap === null) return <EmptyState title="No recent order" body="Once you complete checkout, your summary appears here." href="/shop" cta="Continue shopping" />;

  const steps = [
    "We confirm your order by email and phone.",
    "Your pieces are checked and packed in the atelier, usually within 2 working days.",
    snap.payment === "cod" ? "Pay in cash on delivery. Exchange within 14 days if needed." : "Your bank details are in the order email. Delivery follows once your payment is received.",
  ];
  return (
    <div className="px-gutter pb-40 pt-10 md:mx-auto md:max-w-xl md:pb-16">
      <p className="flex items-center gap-2 text-[13px] text-success"><Icon name="check" width={18} height={18} /> Order received</p>
      <h1 className="mt-3 text-[44px]">Thank you, {snap.details.firstName}.</h1>
      <p className="mt-2 text-taupe">Order {snap.orderNumber}. A confirmation is on its way to {snap.details.email}.</p>

      <section aria-labelledby="sum" className="mt-8">
        <h2 id="sum" className="font-sans text-[18px] font-medium">Summary</h2>
        <ul className="mt-2 border-t border-hairline">
          {snap.lines.map((l, i) => (
            <li key={i} className="flex justify-between gap-4 border-b border-hairline py-3">
              <span>{l.name} × {l.quantity}{l.meta && <span className="block text-[13px] text-taupe">{l.meta}</span>}</span>
              <span className="tabular-nums">{formatPKR(l.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <p className="flex justify-between pt-3 text-[14px]"><span className="text-taupe">Delivery</span><span className="tabular-nums">{snap.delivery ? formatPKR(snap.delivery) : "Free"}</span></p>
        <p className="flex justify-between pt-2 text-[17px]"><span>Total</span><span className="tabular-nums">{formatPKR(snap.total)}</span></p>
        <p className="mt-4 text-[13px] text-taupe">Pay with: {PAYMENT_LABELS[snap.payment].title}. Delivering to {snap.details.line1}, {snap.details.city}.</p>
      </section>

      <section aria-labelledby="next" className="mt-9">
        <h2 id="next" className="font-sans text-[18px] font-medium">What happens next</h2>
        <ol className="mt-3 space-y-3">{steps.map((s, i) => <li key={i} className="flex gap-3 text-taupe"><span className="font-serif text-[22px] leading-none text-z-accent">{i + 1}</span><span>{s}</span></li>)}</ol>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-hairline bg-ivory px-gutter pb-[max(12px,env(safe-area-inset-bottom))] pt-3 md:static md:mt-8 md:max-w-none md:border-0 md:px-0 md:pb-0">
        <Link href="/" className="btn-ink">Continue shopping</Link>
      </div>
    </div>
  );
}
