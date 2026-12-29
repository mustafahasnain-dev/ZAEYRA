import type { Metadata } from "next";
import { getProducts, type Product } from "@/lib/woo";
import { HERO_SLIDES, HOME, type HomeCardLink } from "@/lib/home-content";
import { ErrorState } from "@/components/States";
import { ProductRow } from "@/components/ProductRow";
import { Hero } from "@/components/home/Hero";
import { CardPanel, SectionHead, type Card } from "@/components/home/Sections";
import { Moments } from "@/components/home/Moments";
import { ShopTheLook } from "@/components/home/ShopTheLook";
import { DriftRow } from "@/components/home/DriftRow";

export const revalidate = 600;
export const metadata: Metadata = { title: { absolute: "ZAEYRA — Leather goods" } };

export default async function HomePage() {
  const products = await getProducts().catch(() => null);
  const find = (slug: string) => products?.find((p) => p.slug === slug);
  const pick = (slugs: string[]) => slugs.map(find).filter((p): p is Product => !!p);
  const cards = (links: HomeCardLink[]): Card[] => links.map((l) => {
    const image = l.product ? find(l.product)?.image : null;
    return { href: l.href, title: l.title, photo: l.photo ?? (image ? { src: image.src, alt: image.alt } : null), toned: !l.photo };
  });
  const featured = [...new Set([...pick(HOME.newIn), ...[...(products ?? [])].sort((a, b) => b.id - a.id)])].slice(0, 4);
  const look = pick(HOME.look.products);

  return (
    <div className="z-home overflow-x-clip">
      <Hero slides={HERO_SLIDES} />
      {/* The first panel slides up over the end of the hero with its rounded corners. */}
      <CardPanel id="categories" title="Categories" href="/shop" cards={cards(HOME.categories)} className="relative z-10 -mt-6" />

      {products ? (
        <section aria-labelledby="featured" className="px-4 pb-7 pt-6 lg:px-7 lg:pb-9 lg:pt-10">
          <SectionHead id="featured" title="Featured collection" href="/shop/all" />
          <ProductRow products={featured} grid />
        </section>
      ) : <ErrorState message="The collection is unavailable right now." />}

      <Moments moments={HOME.moments} />
      {look.length > 0 && <ShopTheLook photo={HOME.look.photo} products={look} />}
      <CardPanel id="occasions" title="Occasions" href="/shop/all" cards={cards(HOME.occasions)} />

      <section aria-labelledby="carried" className="px-4 pt-6 lg:px-7 lg:pt-5">
        <SectionHead id="carried" title="ZAEYRA: Carried every day" />
        <DriftRow cards={cards(HOME.drift)} />
      </section>
    </div>
  );
}
