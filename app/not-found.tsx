import { EmptyState } from "@/components/States";
export default function NotFound() {
  return <div className="pb-32 pt-24"><EmptyState title="Not found" body="That page or piece isn’t in the collection." href="/shop" cta="Browse the shop" /></div>;
}
