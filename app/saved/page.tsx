import type { Metadata } from "next";
import { SavedClient } from "@/components/SavedClient";
import { BagButton } from "@/components/BagButton";

export const metadata: Metadata = { title: "Saved" };

export default function SavedPage() {
  return (
    <div className="pb-32 md:pt-8">
      <header className="flex items-center justify-between pl-gutter pr-2 pt-2 md:hidden"><span className="font-serif text-[22px] tracking-[0.4em]">ZAEYRA</span><BagButton /></header>
      <h1 className="px-gutter pb-5 pt-6 text-[44px]">Saved</h1>
      <SavedClient />
    </div>
  );
}
