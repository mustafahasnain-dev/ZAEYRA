import type { Metadata } from "next";
import { SavedClient } from "@/components/SavedClient";
import { PageTitle } from "@/components/PageTitle";

export const metadata: Metadata = { title: "Saved" };

export default function SavedPage() {
  return (
    <div className="pb-16">
      <PageTitle>Saved</PageTitle>
      <SavedClient />
    </div>
  );
}
