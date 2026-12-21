import type { Metadata } from "next";
import { WP_URL } from "@/lib/woo";
import { PageHeader } from "@/components/PageHeader";
import { CheckoutClient } from "@/components/CheckoutClient";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <div>
      <PageHeader title="Checkout" back="/bag" showBag={false} />
      <h1 className="hidden px-gutter pt-10 text-center text-[56px] md:block">Checkout</h1>
      <CheckoutClient wooCheckoutUrl={`${WP_URL}/checkout/`} />
    </div>
  );
}
