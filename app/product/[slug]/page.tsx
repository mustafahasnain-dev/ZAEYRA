import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPairings, getProductBySlug, getProducts, getReviews, type Product, type ProductDetail, type Review } from "@/lib/woo";
import { GROUPS } from "@/lib/home-content";
import { cleanNotes } from "@/lib/format";
import { ProductView } from "@/components/ProductView";
import { ProductReviews } from "@/components/ProductReviews";
import { ProductTabs } from "@/components/ProductTabs";
import { ProductRow } from "@/components/ProductRow";
import { ErrorState } from "@/components/States";

type Props = { params: Promise<{ slug: string }> };

/** Pre-render every product at build time; refresh in the background every 10 minutes. */
export const revalidate = 600;
export async function generateStaticParams() {
  try { return (await getProducts()).map((p) => ({ slug: p.slug })); } catch { return []; }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductBySlug(slug).catch(() => null);
  return { title: p?.name ?? "Product", description: p ? cleanNotes(p.shortDescription) : undefined };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  let product: ProductDetail | null, pairings: Product[], reviews: Review[], all: Product[];
  try {
    // Everything in parallel; the catalogue itself is cached and shared, so only variations hit the network.
    all = await getProducts();
    const base = all.find((p) => p.slug === slug);
    [product, pairings, reviews] = await Promise.all([getProductBySlug(slug), base ? getPairings(base, 8).catch(() => []) : [], getReviews().catch(() => [])]);
  } catch { return <div className="pb-16"><ErrorState message="This piece couldn’t be loaded." /></div>; }
  if (!product) notFound();

  const id = product.id;
  const own = new Set(product.categories.map((c) => c.id));
  const others = all.filter((p) => p.id !== id);
  const same = others.filter((p) => p.categories.some((c) => own.has(c.id)));
  const more = [...new Set([...same, ...pairings, ...others])].slice(0, 3);
  const group = (key: string) => others.filter((p) => p.categories.some((c) => GROUPS[key].categories.includes(c.slug)));
  const tabs = [
    { label: "New arrivals", products: [...others].sort((a, b) => b.id - a.id).slice(0, 8) },
    { label: "Wallets", products: group("wallets") },
    { label: "Small goods", products: group("small-goods") },
  ].filter((t) => t.products.length > 0);

  return (
    <div className="z-wide overflow-x-clip pb-8">
      <ProductView product={product} more={more} />
      <ProductReviews name={product.name} reviews={reviews.filter((r) => r.productId === id)} />
      {tabs.length > 0 && <ProductTabs tabs={tabs} />}
      {pairings.length > 0 && (
        <section aria-labelledby="like" className="px-4 pt-10 lg:px-7">
          <div className="mb-5 flex justify-center"><h2 id="like" className="glass rounded-full px-[18px] py-2.5 font-sans text-[13px] font-semibold leading-[17px]">You may also like</h2></div>
          <ProductRow products={pairings} />
        </section>
      )}
    </div>
  );
}
