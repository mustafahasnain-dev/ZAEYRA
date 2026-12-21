/**
 * Checkout contracts.
 *
 * Today: the storefront collects details, then hands off to WooCommerce's native checkout page.
 * Later: replace `processPayment` with the custom payment step (Store API `POST /checkout`
 * with a payment gateway, or a gateway SDK) without touching the form UI.
 */
export type DeliveryMethod = "standard" | "pickup";
export type PaymentMethod = "cod" | "card" | "bank_transfer";

export interface CheckoutContact { email: string; phone: string }
export interface CheckoutAddress { firstName: string; lastName: string; line1: string; city: string; postcode: string }

export interface CheckoutDraft {
  contact: CheckoutContact;
  address: CheckoutAddress;
  delivery: DeliveryMethod;
  payment: PaymentMethod;
}

export interface OrderSnapshot {
  placedAt: string;
  draft: CheckoutDraft;
  lines: { name: string; quantity: number; lineTotal: number; meta: string }[];
  total: number;
}

export type PaymentResult =
  | { status: "handoff"; url: string }          // current behaviour: redirect to WooCommerce checkout
  | { status: "paid"; orderId: number }          // future: payment completed in-app
  | { status: "failed"; message: string };

/** TODO(payments): custom payment step. Currently every method hands off to WooCommerce. */
export interface PaymentStep {
  method: PaymentMethod;
  processPayment(draft: CheckoutDraft): Promise<PaymentResult>;
}

export const PAYMENT_LABELS: Record<PaymentMethod, { title: string; note: string }> = {
  cod: { title: "Cash on delivery", note: "Pay in cash when your order arrives." },
  card: { title: "Card", note: "Secure card payment on the next step." },
  bank_transfer: { title: "Bank transfer", note: "Transfer details are shared after you confirm." },
};

export const SNAPSHOT_KEY = "zaeyra:last-order";

export const handoffStep: PaymentStep["processPayment"] = async () => ({ status: "handoff", url: "" });
