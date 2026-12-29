import type { Metadata } from "next";
import { SearchClient } from "@/components/SearchClient";
import { PageTitle } from "@/components/PageTitle";

export const metadata: Metadata = { title: "Search" };

export default function SearchPage() {
  return (
    <div className="z-wide pb-16 [--gutter:16px] lg:[--gutter:28px]">
      <PageTitle>Search</PageTitle>
      <SearchClient />
    </div>
  );
}
