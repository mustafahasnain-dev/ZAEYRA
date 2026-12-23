import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { PageHeader } from "@/components/PageHeader";
import { BagClient } from "@/components/BagClient";

export const metadata: Metadata = { title: "Bag" };

export default function BagPage() {
  return (
    <div className="pb-16">
      <PageHeader />
      <PageTitle>Bag</PageTitle>
      <BagClient />
    </div>
  );
}
