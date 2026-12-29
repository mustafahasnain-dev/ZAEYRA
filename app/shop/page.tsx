import type { Metadata } from "next";
import { getCategories, getProducts } from "@/lib/woo";
import { CardPanel } from "@/components/home/Sections";
import { EmptyState, ErrorState } from "@/components/States";

export const metadata: Metadata = { title: "Shop" };

/** All categories as picture cards. A category without its own picture borrows its first product's. */
export default async function ShopPage() {
  let categories, products;
  try { [categories, products] = await Promise.all([getCategories(), getProducts()]); }
  catch { return <div className="pb-16"><ErrorState message="Categories are unavailable right now." /></div>; }
  if (!categories.length) return <EmptyState title="No categories yet" body="The collection is being prepared." />;
  const cards = categories.map((c) => {
    const image = c.image ?? products.find((p) => p.image && p.categories.some((x) => x.id === c.id))?.image;
    return { href: `/shop/${c.slug}`, title: c.name, photo: image ? { src: image.src, alt: "" } : null, toned: true };
  });
  return <div className="z-wide pb-6"><CardPanel as="h1" id="shop" title="Categories" cards={cards} /></div>;
}
