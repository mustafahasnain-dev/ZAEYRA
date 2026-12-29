import type { Metadata } from "next";
import { SavedClient } from "@/components/SavedClient";
import { PageTitle } from "@/components/PageTitle";

export const metadata: Metadata = { title: "Saved" };

export default function SavedPage() {
  return (
    <div className="z-wide pb-16 [--gutter:16px] lg:[--gutter:28px]">
      <PageTitle>Saved</PageTitle>
      <SavedClient />
    </div>
  );
}
