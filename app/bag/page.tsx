import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { BagClient } from "@/components/BagClient";

export const metadata: Metadata = { title: "Bag" };

export default function BagPage() {
  return (
    <div className="pb-32">
      <PageHeader title="Bag" showBag={false} />
      <h1 className="hidden px-gutter pb-8 pt-10 text-[56px] md:block">Bag</h1>
      <BagClient />
    </div>
  );
}
