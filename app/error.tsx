"use client";
import { ErrorState } from "@/components/States";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return <div className="pb-32 pt-24"><ErrorState onRetry={reset} /></div>;
}
