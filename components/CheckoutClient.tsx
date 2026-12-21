"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "./Providers";
import { EmptyState } from "./States";
import { formatPKR } from "@/lib/format";
import { PAYMENT_LABELS, SNAPSHOT_KEY, type CheckoutDraft, type DeliveryMethod, type OrderSnapshot, type PaymentMethod } from "@/lib/checkout";

const DELIVERY: { key: DeliveryMethod; title: string; note: string }[] = [
  { key: "standard", title: "Standard delivery", note: "2–5 working days. Free over PKR 15,000." },
  { key: "pickup", title: "Studio pickup", note: "Ready in 2 working days." },
];


function Field({ name, label, type = "text", autoComplete, required = true, error }: { name: string; label: string; type?: string; autoComplete?: string; required?: boolean; error?: string }) {
  return (
    <div className="mt-3">
      <label htmlFor={`f-${name}`} className="text-[13px] text-taupe">{label}{!required && " (optional)"}</label>
      <input id={`f-${name}`} name={name} type={type} autoComplete={autoComplete} required={required} aria-invalid={!!error} aria-describedby={error ? `e-${name}` : undefined} className={`field mt-1 ${error ? "border-error" : ""}`} />
      {error && <p id={`e-${name}`} className="mt-1 text-[13px] text-error">{error}</p>}
    </div>
  );
}

function Radio<T extends string>({ group, value, current, set, title, note }: { group: string; value: T; current: T; set: (v: T) => void; title: string; note: string }) {
  return (
    <label className={`mt-2 flex min-h-touch cursor-pointer items-start gap-3 border p-3 ${current === value ? "border-ink" : "border-hairline"}`}>
      <input type="radio" name={group} checked={current === value} onChange={() => set(value)} className="mt-1 h-4 w-4 accent-burgundy" />
      <span><span className="block">{title}</span><span className="block text-[13px] text-taupe">{note}</span></span>
    </label>
  );
}

/** Screen 7 — Checkout. Collects details, then hands off to WooCommerce's native checkout. */
export function CheckoutClient({ wooCheckoutUrl }: { wooCheckoutUrl: string }) {
  const { cart, loading } = useCart();
  const router = useRouter();
  const [delivery, setDelivery] = useState<DeliveryMethod>("standard");
  const [payment, setPayment] = useState<PaymentMethod>("cod");
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (loading) return <div className="mx-gutter h-40 animate-pulse bg-stone" aria-busy="true" />;
  if (!cart || cart.items.length === 0) return <EmptyState title="Nothing to check out" body="Add a piece to your bag first." href="/shop" cta="Browse the shop" />;

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    const next: Record<string, string> = {};
    if (!/^\S+@\S+\.\S+$/.test(v("email"))) next.email = "Enter a valid email address.";
    if (v("phone").replace(/\D/g, "").length < 10) next.phone = "Enter a phone number with at least 10 digits.";
    for (const [k, label] of [["firstName", "first name"], ["lastName", "last name"], ["line1", "address"], ["city", "city"]] as const) if (!v(k)) next[k] = `Enter your ${label}.`;
    setErrors(next);
    if (Object.keys(next).length) { document.getElementById(`f-${Object.keys(next)[0]}`)?.focus(); return; }

    const draft: CheckoutDraft = {
      contact: { email: v("email"), phone: v("phone") },
      address: { firstName: v("firstName"), lastName: v("lastName"), line1: v("line1"), city: v("city"), postcode: v("postcode") },
      delivery, payment,
    };
    const snapshot: OrderSnapshot = {
      placedAt: new Date().toISOString(), draft, total: cart!.total,
      lines: cart!.items.map((l) => ({ name: l.name, quantity: l.quantity, lineTotal: l.lineTotal, meta: l.meta.map((m) => m.value).join(", ") })),
    };
    try { sessionStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snapshot)); } catch { /* summary page falls back to empty state */ }
    // Hand-off: WooCommerce's native checkout completes the order. See lib/checkout.ts for the custom payment placeholder.
    window.location.assign(wooCheckoutUrl);
  }

  return (
    <form onSubmit={submit} noValidate className="px-gutter pb-40 md:mx-auto md:max-w-xl md:pb-16 md:pt-8">
      <fieldset><legend className="font-serif text-[26px]">Contact</legend>
        <Field error={errors.email} name="email" label="Email" type="email" autoComplete="email" />
        <Field error={errors.phone} name="phone" label="Phone" type="tel" autoComplete="tel" />
      </fieldset>
      <fieldset className="mt-9"><legend className="font-serif text-[26px]">Delivery address</legend>
        <Field error={errors.firstName} name="firstName" label="First name" autoComplete="given-name" />
        <Field error={errors.lastName} name="lastName" label="Last name" autoComplete="family-name" />
        <Field error={errors.line1} name="line1" label="Address" autoComplete="address-line1" />
        <Field error={errors.city} name="city" label="City" autoComplete="address-level2" />
        <Field error={errors.postcode} name="postcode" label="Postcode" autoComplete="postal-code" required={false} />
      </fieldset>
      <fieldset className="mt-9"><legend className="font-serif text-[26px]">Delivery method</legend>
        {DELIVERY.map((d) => <Radio key={d.key} group="delivery" value={d.key} current={delivery} set={setDelivery} title={d.title} note={d.note} />)}
      </fieldset>
      <fieldset className="mt-9"><legend className="font-serif text-[26px]">Payment</legend>
        {(Object.keys(PAYMENT_LABELS) as PaymentMethod[]).map((k) => <Radio key={k} group="payment" value={k} current={payment} set={setPayment} title={PAYMENT_LABELS[k].title} note={PAYMENT_LABELS[k].note} />)}
      </fieldset>

      <p className="mt-6 text-[13px] text-taupe">You’ll confirm and pay on our secure WooCommerce checkout next.</p>
      <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-[430px] border-t border-hairline bg-ivory px-gutter pb-[max(12px,env(safe-area-inset-bottom))] pt-3 md:static md:mt-8 md:max-w-none md:border-0 md:px-0 md:pb-0">
        <button type="submit" className="btn-primary">Continue · {formatPKR(cart.total)}</button>
        <button type="button" onClick={() => router.push("/bag")} className="mt-1 min-h-touch w-full text-[13px] text-taupe underline underline-offset-4">Back to bag</button>
      </div>
    </form>
  );
}
