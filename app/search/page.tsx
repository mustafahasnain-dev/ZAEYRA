import type { Metadata } from "next";
import { SearchClient } from "@/components/SearchClient";

export const metadata: Metadata = { title: "Search" };

export default function SearchPage() {
  return (
    <div className="pb-32 md:pt-0">
      <h1 className="px-gutter pb-5 pt-10 text-[44px]">Search</h1>
      <SearchClient />
    </div>
  );
}
