import type { Metadata } from "next";
import { OrderConfirmed } from "@/components/OrderConfirmed";

export const metadata: Metadata = { title: "Order confirmed" };

export default async function OrderConfirmedPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order } = await searchParams;
  return <OrderConfirmed orderRef={order?.replace(/[^\w-]/g, "").slice(0, 20)} />;
}
