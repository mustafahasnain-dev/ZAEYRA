import type { Metadata } from "next";
import { AccountClient } from "@/components/AccountClient";
import { PageTitle } from "@/components/PageTitle";

export const metadata: Metadata = { title: "Account" };

export default function AccountPage() {
  return (
    <div className="pb-16 md:mx-auto md:max-w-xl">
      <PageTitle>Account</PageTitle>
      <AccountClient />
    </div>
  );
}
