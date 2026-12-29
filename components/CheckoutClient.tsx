"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "./Providers";
import { EmptyState, ErrorState } from "./States";
import { formatPKR } from "@/lib/format";
import type { Cart } from "@/lib/woo/types";
import { PAYMENT_LABELS, PROVINCES, SNAPSHOT_KEY, validateDetails, type CheckoutDetails, type CheckoutErrors, type OrderSnapshot, type PaymentMethod } from "@/lib/checkout";

const PAYMENT_ERROR = "We can’t take online orders just now. Your bag is saved, so please try again later.";

function Field({ name, label, error, ...input }: { name: keyof CheckoutDetails; label: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="mt-3">
      <label htmlFor={`f-${name}`} className="text-[13px] text-taupe">{label}</label>
      <input id={`f-${name}`} name={name} required aria-invalid={!!error} aria-describedby={error ? `e-${name}` : undefined} className={`field mt-1 ${error ? "border-error" : ""}`} {...input} />
      {error && <p id={`e-${name}`} className="mt-1 text-[13px] text-error">{error}</p>}
    </div>
  );
}

function Radio({ group, checked, onSelect, title, note, disabled }: { group: string; checked: boolean; onSelect: () => void; title: string; note: string; disabled?: boolean }) {
  return (
    <label className={`mt-2 flex min-h-touch cursor-pointer items-start gap-3 border p-3 ${checked ? "border-ink" : "border-hairline"}`}>
      <input type="radio" name={group} checked={checked} disabled={disabled} onChange={onSelect} className="mt-1 h-4 w-4 accent-z-accent" />
      <span><span className="block">{title}</span><span className="block text-[13px] text-taupe">{note}</span></span>
    </label>
  );
}

type Reply = { cart?: Cart; orderNumber?: string; error?: string; errors?: CheckoutErrors };
async function post(body: object): Promise<Reply> {
  try {
    const res = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return (await res.json()) as Reply;
  } catch { return { error: "The connection dropped. Check your email for an order confirmation before trying again." }; }
}

/** Screen 7 — Checkout. Places the order in WooCommerce through /api/checkout. */
export function CheckoutClient() {
  const { cart, loading, error: cartError, busy, refresh, applyCart } = useCart();
  const router = useRouter();
  const [payment, setPayment] = useState<PaymentMethod | null>(null);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [message, setMessage] = useState("");
  const [province, setProvince] = useState("");
  const [quoting, setQuoting] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [placed, setPlaced] = useState(false);
  const sending = useRef(false);
  const alertRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (message) alertRef.current?.focus(); }, [message]);

  if (placed || loading) return <div className="mx-gutter h-40 animate-pulse bg-stone" aria-busy="true" aria-label="Loading" />;
  if (!cart) return <ErrorState message={cartError ?? "Your bag couldn’t be loaded."} onRetry={() => void refresh()} />;
  if (cart.items.length === 0) return <EmptyState title="Nothing to check out" body="Add a piece to your bag first." href="/shop" cta="Browse the shop" />;

  const methods = cart.paymentMethods;
  const chosen = payment && methods.includes(payment) ? payment : methods[0];
  const undeliverable = !!province && !quoting && cart.needsDelivery && cart.deliveryRates.length === 0;

  async function updateDelivery(body: object) {
    setQuoting(true); setMessage("");
    const r = await post(body);
    setQuoting(false);
    if (r.cart) applyCart(r.cart); else setMessage(r.error ?? "Delivery options are unavailable right now. Please try again.");
  }

  function showErrors(next: CheckoutErrors) {
    setErrors(next);
    const order: (keyof CheckoutDetails)[] = ["email", "phone", "firstName", "lastName", "line1", "city", "province", "postcode"];
    const first = order.find((k) => next[k]);
    if (first) document.getElementById(`f-${first}`)?.focus();
    return !!first;
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending.current || !cart || !chosen) return;
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    const details: CheckoutDetails = { email: v("email"), phone: v("phone"), firstName: v("firstName"), lastName: v("lastName"), line1: v("line1"), city: v("city"), province: v("province"), postcode: v("postcode") };
    if (showErrors(validateDetails(details))) return;

    sending.current = true; setPlacing(true); setMessage("");
    const r = await post({ action: "place", details, payment: chosen, expectedTotal: cart.total });
    if (r.orderNumber) {
      const snapshot: OrderSnapshot = {
        orderNumber: r.orderNumber, placedAt: new Date().toISOString(), details, payment: chosen, delivery: cart.delivery, total: cart.total,
        lines: cart.items.map((l) => ({ name: l.name, quantity: l.quantity, lineTotal: l.lineTotal, meta: l.meta.map((m) => m.value).join(", ") })),
      };
      try { sessionStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snapshot)); } catch { /* the order email still has everything */ }
      setPlaced(true);
      router.replace("/order-confirmed");
      void refresh();
      return;
    }
    sending.current = false; setPlacing(false);
    if (r.cart) applyCart(r.cart);
    if (r.errors) showErrors(r.errors);
    setMessage(r.error ?? "Your order couldn’t be placed. Please try again.");
  }

  const locked = placing || quoting || busy;
  return (
    <form onSubmit={submit} noValidate className="px-gutter pb-52 md:mx-auto md:max-w-xl md:pb-16">
      {!methods.length && <p role="status" className="mb-6 border border-error p-3 text-[14px] text-error">{PAYMENT_ERROR}</p>}
      <fieldset disabled={placing}><legend className="font-sans text-[18px] font-medium">Contact</legend>
        <Field error={errors.email} name="email" label="Email" type="email" autoComplete="email" />
        <Field error={errors.phone} name="phone" label="Phone" type="tel" autoComplete="tel" />
      </fieldset>
      <fieldset disabled={placing} className="mt-9"><legend className="font-sans text-[18px] font-medium">Delivery address</legend>
        <Field error={errors.firstName} name="firstName" label="First name" autoComplete="given-name" />
        <Field error={errors.lastName} name="lastName" label="Last name" autoComplete="family-name" />
        <Field error={errors.line1} name="line1" label="Address" autoComplete="street-address" />
        <Field error={errors.city} name="city" label="City" autoComplete="address-level2" />
        <div className="mt-3">
          <label htmlFor="f-province" className="text-[13px] text-taupe">Province</label>
          <select id="f-province" name="province" required value={province} disabled={locked} autoComplete="address-level1" aria-invalid={!!errors.province} aria-describedby={errors.province ? "e-province" : undefined}
            onChange={(e) => { setProvince(e.target.value); if (e.target.value) void updateDelivery({ action: "quote", province: e.target.value }); }} className={`field mt-1 ${errors.province ? "border-error" : ""}`}>
            <option value="">Choose a province</option>
            {PROVINCES.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}
          </select>
          {errors.province && <p id="e-province" className="mt-1 text-[13px] text-error">{errors.province}</p>}
        </div>
        <Field error={errors.postcode} name="postcode" label="Postcode" autoComplete="postal-code" inputMode="numeric" maxLength={5} />
        <p className="mt-3 text-[13px] text-taupe">We deliver within Pakistan.</p>
      </fieldset>

      {cart.needsDelivery && (
        <fieldset disabled={locked} className="mt-9" aria-busy={quoting}><legend className="font-sans text-[18px] font-medium">Delivery method</legend>
          {!province && <p className="mt-2 text-taupe">Choose your province to see delivery options.</p>}
          {quoting && <p role="status" className="mt-2 text-taupe">Checking delivery options…</p>}
          {undeliverable && <p className="mt-2 text-error">We don’t deliver to this province yet.</p>}
          {!!province && !quoting && cart.deliveryRates.map((r) => (
            <Radio key={r.packageId + r.id} group={`delivery-${r.packageId}`} checked={r.selected} onSelect={() => void updateDelivery({ action: "rate", packageId: r.packageId, rateId: r.id })} title={r.name} note={r.price ? formatPKR(r.price) : "Free"} />
          ))}
        </fieldset>
      )}

      {methods.length > 0 && (
        <fieldset disabled={placing} className="mt-9"><legend className="font-sans text-[18px] font-medium">Payment</legend>
          {methods.map((m) => <Radio key={m} group="payment" checked={chosen === m} onSelect={() => setPayment(m)} title={PAYMENT_LABELS[m].title} note={PAYMENT_LABELS[m].note} />)}
        </fieldset>
      )}

      <section aria-labelledby="summary" className="mt-9 bg-stone p-5">
        <h2 id="summary" className="font-sans text-[18px] font-medium">Your order</h2>
        <ul className="mt-2">
          {cart.items.map((l) => <li key={l.key} className="flex justify-between gap-4 py-1.5 text-[14px]"><span>{l.name} × {l.quantity}{l.meta.length > 0 && <span className="block text-[13px] text-taupe">{l.meta.map((m) => m.value).join(", ")}</span>}</span><span className="tabular-nums">{formatPKR(l.lineTotal)}</span></li>)}
        </ul>
        {cart.needsDelivery && <p className="mt-2 flex justify-between text-[14px]"><span className="text-taupe">Delivery</span><span>{!province || undeliverable ? "—" : cart.delivery ? formatPKR(cart.delivery) : "Free"}</span></p>}
        <p className="mt-3 flex justify-between border-t border-ink/20 pt-3 text-[17px]"><span>Total</span><span className="tabular-nums">{formatPKR(cart.total)}</span></p>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-hairline bg-ivory px-gutter pb-[max(12px,env(safe-area-inset-bottom))] pt-3 md:static md:mt-8 md:border-0 md:px-0 md:pb-0">
        {message && <p ref={alertRef} role="alert" tabIndex={-1} className="mb-2 text-[13px] text-error">{message}</p>}
        <button type="submit" disabled={locked || !methods.length || undeliverable} className="btn-primary">{placing ? "Placing your order…" : `Place order · ${formatPKR(cart.total)}`}</button>
        <Link href="/bag" className="mt-1 flex min-h-touch items-center justify-center text-[13px] text-taupe underline underline-offset-4">Back to bag</Link>
      </div>
    </form>
  );
}
