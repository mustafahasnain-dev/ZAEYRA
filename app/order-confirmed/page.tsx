import type { Metadata } from "next";
import { OrderConfirmed } from "@/components/OrderConfirmed";

export const metadata: Metadata = { title: "Order confirmed" };

export default function OrderConfirmedPage() {
  return <OrderConfirmed />;
}
