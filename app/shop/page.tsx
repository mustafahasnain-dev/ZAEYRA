import Link from "next/link";
import type { Metadata } from "next";
import { getCategories } from "@/lib/woo";
import { Icon } from "@/components/Icons";
import { BagButton } from "@/components/BagButton";
import { EmptyState, ErrorState } from "@/components/States";

export const metadata: Metadata = { title: "Shop" };

/** Screen 3 — Shop: all categories with counts. */
export default async function ShopPage() {
  let categories;
  try { categories = await getCategories(); }
  catch { return <div className="pb-32 pt-24"><ErrorState message="Categories are unavailable right now." /></div>; }

  return (
    <div className="pb-32 md:pt-8">
      <header className="flex items-center justify-between pl-gutter pr-2 pt-2 md:hidden">
        <span className="font-serif text-[22px] tracking-[0.4em]">ZAEYRA</span>
        <BagButton />
      </header>
      <h1 className="px-gutter pb-4 pt-6 text-[44px]">Shop</h1>
      {categories.length === 0 ? <EmptyState title="No categories yet" body="The collection is being prepared." /> : (
        <ul className="border-t border-hairline mx-gutter md:max-w-3xl">
          <li className="border-b border-hairline">
            <Link href="/shop/all" className="flex min-h-[64px] items-center justify-between"><span className="font-serif text-[26px]">All pieces</span><Icon name="chevron" className="-rotate-90 text-taupe" /></Link>
          </li>
          {categories.map((c) => (
            <li key={c.id} className="border-b border-hairline">
              <Link href={`/shop/${c.slug}`} className="flex min-h-[64px] items-center justify-between">
                <span className="font-serif text-[26px]">{c.name}</span>
                <span className="flex items-center gap-3 text-[13px] text-taupe"><span aria-label={`${c.count} pieces`}>{c.count}</span><Icon name="chevron" className="-rotate-90" /></span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
