import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPairings, getProductBySlug, getProducts } from "@/lib/woo";
import { PageHeader } from "@/components/PageHeader";
import { ProductView } from "@/components/ProductView";
import { Accordion } from "@/components/Accordion";
import { ProductImage } from "@/components/ProductImage";
import { Price } from "@/components/Price";
import { ErrorState } from "@/components/States";
import { formatPKR } from "@/lib/format";
import { SITE } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

/** Pre-render every product at build time; refresh in the background every 10 minutes. */
export const revalidate = 600;
export async function generateStaticParams() {
  try { return (await getProducts()).map((p) => ({ slug: p.slug })); } catch { return []; }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductBySlug(slug).catch(() => null);
  return { title: p?.name ?? "Product", description: p?.shortDescription };
}

/** Screen 5 — Product page. */
export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  let product, pairings;
  try {
    // Everything in parallel; the catalogue itself is cached and shared, so only variations hit the network.
    const base = (await getProducts()).find((p) => p.slug === slug);
    [product, pairings] = await Promise.all([
      getProductBySlug(slug),
      base ? getPairings(base).catch(() => []) : Promise.resolve([]),
    ]);
  } catch { return <div className="pb-16"><PageHeader back="/shop" /><ErrorState message="This piece couldn’t be loaded." /></div>; }
  if (!product) notFound();

  return (
    <div className="pb-14 md:pb-20">
      <PageHeader back={`/shop/${product.categories[0]?.slug ?? "all"}`} />
      <ProductView product={product}>
        <Accordion items={[
          { title: "Size & fit", body: <p>{product.description || "Dimensions and sizing are confirmed per piece. Contact us if you would like measurements before you order."}</p> },
          { title: "Leather & care", body: <p>Full-grain leather with a natural finish; expect small marks that become patina. Keep away from prolonged water, wipe with a soft dry cloth and condition once or twice a year.</p> },
          { title: "Delivery & exchange", body: <p>Cash on delivery nationwide. Delivery is {formatPKR(SITE.deliveryFee)}, or free over {formatPKR(SITE.freeDeliveryOver)}. Exchange within 14 days if unused and in original packaging.</p> },
        ]} />
      </ProductView>

      {pairings.length > 0 && (
        <section aria-labelledby="pair" className="pt-12 md:pt-20">
          <div className="px-gutter pb-6 md:pb-9"><div aria-hidden className="border-t border-dashed border-z-accent/60" /><h2 id="pair" className="mt-5 text-[32px] md:mt-7 md:text-[48px]">Carries well with</h2></div>
          <ul className="scrollx flex gap-3 overflow-x-auto px-gutter">
            {pairings.map((p) => (
              <li key={p.id} className="w-[150px] shrink-0 md:w-[220px]">
                <Link href={`/product/${p.slug}`} className="block">
                  <div className="aspect-[4/5]"><ProductImage image={p.image} name={p.name} sizes="(min-width: 768px) 220px, 150px" /></div>
                  <p className="mt-2 font-serif text-[18px] leading-tight">{p.name}</p>
                  <p className="mt-1 text-[14px]"><Price amount={p.price} max={p.priceMax} /></p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
