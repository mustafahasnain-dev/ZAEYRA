import type { Metadata } from "next";
import { SearchClient } from "@/components/SearchClient";
import { PageTitle } from "@/components/PageTitle";

export const metadata: Metadata = { title: "Search" };

export default function SearchPage() {
  return (
    <div className="pb-16">
      <PageTitle>Search</PageTitle>
      <SearchClient />
    </div>
  );
}
