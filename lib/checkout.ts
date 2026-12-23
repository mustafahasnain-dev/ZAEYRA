/**
 * Checkout contracts, shared by the browser and the server.
 *
 * Orders are placed with the WooCommerce Store API (`POST /checkout`) from `app/api/checkout/route.ts`.
 * Only methods that need no extra payment screen are supported. A card gateway needs its own
 * payment fields or redirect before it can be added here.
 */
export type PaymentMethod = "cod" | "bacs";

export const PAYMENT_LABELS: Record<PaymentMethod, { title: string; note: string }> = {
  cod: { title: "Cash on delivery", note: "Pay in cash when your order arrives." },
  bacs: { title: "Bank transfer", note: "We’ll send the bank details with your order email." },
};
export const isPaymentMethod = (v: string): v is PaymentMethod => v in PAYMENT_LABELS;

export const STORE_CURRENCY = "PKR";

/** WooCommerce's province codes for Pakistan. */
export const PROVINCES: { code: string; name: string }[] = [
  { code: "PB", name: "Punjab" },
  { code: "SD", name: "Sindh" },
  { code: "KP", name: "Khyber Pakhtunkhwa" },
  { code: "BA", name: "Balochistan" },
  { code: "IS", name: "Islamabad Capital Territory" },
  { code: "GB", name: "Gilgit Baltistan" },
  { code: "JK", name: "Azad Kashmir" },
  { code: "TA", name: "FATA" },
];

export interface CheckoutDetails {
  email: string; phone: string; firstName: string; lastName: string;
  line1: string; city: string; province: string; postcode: string;
}
export type CheckoutErrors = Partial<Record<keyof CheckoutDetails, string>>;

/** Same rules in the browser (instant feedback) and on the server (trusted check). */
export function validateDetails(d: CheckoutDetails): CheckoutErrors {
  const e: CheckoutErrors = {};
  if (!/^\S+@\S+\.\S+$/.test(d.email)) e.email = "Enter a valid email address.";
  if (d.phone.replace(/\D/g, "").length < 10) e.phone = "Enter a phone number with at least 10 digits.";
  if (!d.firstName) e.firstName = "Enter your first name.";
  if (!d.lastName) e.lastName = "Enter your last name.";
  if (!d.line1) e.line1 = "Enter your address.";
  if (!d.city) e.city = "Enter your city.";
  if (!PROVINCES.some((p) => p.code === d.province)) e.province = "Choose your province.";
  if (!/^\d{5}$/.test(d.postcode)) e.postcode = "Enter your 5-digit postcode.";
  return e;
}

export interface OrderSnapshot {
  orderNumber: string;
  placedAt: string;
  details: CheckoutDetails;
  payment: PaymentMethod;
  lines: { name: string; quantity: number; lineTotal: number; meta: string }[];
  delivery: number;
  total: number;
}

export const SNAPSHOT_KEY = "zaeyra:last-order:v2";
