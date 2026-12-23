import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { PageHeader } from "@/components/PageHeader";
import { CheckoutClient } from "@/components/CheckoutClient";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <div>
      <PageHeader back="/bag" />
      <div className="md:mx-auto md:max-w-xl"><PageTitle>Checkout</PageTitle></div>
      <CheckoutClient />
    </div>
  );
}
