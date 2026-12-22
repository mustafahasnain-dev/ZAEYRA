import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { getCategories, getPageText, getProducts } from "@/lib/woo";
import { SITE } from "@/lib/site";
import { MenuButton } from "@/components/MenuButton";
import { BagButton } from "@/components/BagButton";
import { ProductGrid } from "@/components/ProductCard";
import { ProductImage, ImagePlaceholder } from "@/components/ProductImage";
import { TrustStrip } from "@/components/TrustStrip";
import { ErrorState } from "@/components/States";

export const revalidate = 600;
export const metadata: Metadata = { title: { absolute: "ZAEYRA — Leather goods" } };

const ATELIER_FALLBACK = "Every ZAEYRA piece is cut, edged and stitched by hand from full-grain leather, then finished to age slowly and well. We make fewer things, and make them to last.";

/** Screen 2 — Home. */
export default async function HomePage() {
  let data;
  try {
    const [products, categories, atelier] = await Promise.all([getProducts(), getCategories(), getPageText("atelier")]);
    data = { products, categories, atelier };
  } catch {
    return <div className="pb-32 pt-24"><ErrorState message="The collection is unavailable right now." /></div>;
  }
  const { products, categories, atelier } = data;
  const hero = products.find((p) => p.slug === SITE.heroSlug) ?? products[0];
  const fresh = [...products].sort((a, b) => b.id - a.id).slice(0, 4);
  const tileFor = (catId: number) => products.find((p) => p.categories.some((c) => c.id === catId))?.image ?? null;
  const menuLinks = [{ href: "/shop", label: "Shop all" }, ...categories.map((c) => ({ href: `/shop/${c.slug}`, label: c.name })), { href: "/saved", label: "Saved" }, { href: "/account", label: "Account" }];

  return (
    <div className="pb-32 md:pb-0">
      <section className="on-dark relative flex min-h-[calc(100dvh-24px)] flex-col md:min-h-[600px] md:h-[calc(100dvh-72px)] md:max-h-[820px] bg-chocolate text-ivory">
        {hero?.image ? <Image src={hero.image.src} alt={hero.image.alt || `${hero.name} in leather`} fill priority sizes="430px" className="object-cover" /> : <div className="absolute inset-0"><ImagePlaceholder /></div>}
        <div className="absolute inset-0 bg-chocolate/45" aria-hidden />
        <header className="relative grid grid-cols-[44px_1fr_44px] md:hidden items-center px-2 pt-2">
          <MenuButton links={menuLinks} tone="light" />
          <p className="text-center font-serif text-[22px] tracking-[0.4em]">ZAEYRA</p>
          <BagButton tone="light" />
        </header>
        <div className="relative mt-auto px-gutter pb-28 md:pb-20">
          <p className="text-[12px] uppercase tracking-[0.2em] text-champagne">New season</p>
          <h1 className="mt-3 max-w-[11ch] text-[56px] leading-[0.96] md:text-[96px]">The quiet edit</h1>
          <p className="mt-4 max-w-[28ch] text-ivory/85">Soft structure, deep colour, hardware kept to a whisper.</p>
          <Link href="/shop" className="mt-7 inline-flex min-h-touch items-center border-b border-ivory text-[13px] uppercase tracking-[0.16em]">Discover</Link>
        </div>
      </section>

      <section aria-labelledby="cats" className="pt-12">
        <div className="flex items-baseline justify-between px-gutter">
          <h2 id="cats" className="text-[32px]">Shop by category</h2>
          <Link href="/shop" className="inline-flex min-h-touch items-center text-[13px] text-taupe underline underline-offset-4">View all</Link>
        </div>
        <ul className="scrollx mt-3 flex gap-3 overflow-x-auto px-gutter md:gap-5">
          {categories.map((c) => (
            <li key={c.id} className="w-[132px] shrink-0 md:w-[200px]">
              <Link href={`/shop/${c.slug}`} className="block">
                <div className="aspect-[3/4]"><ProductImage image={c.image ?? tileFor(c.id)} name={c.name} sizes="132px" /></div>
                <p className="mt-2 text-[13px] leading-tight">{c.name}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="new" className="pt-14">
        <h2 id="new" className="px-gutter pb-5 text-[32px]">New this season</h2>
        <ProductGrid products={fresh} />
        <div className="px-gutter pt-8"><Link href="/shop" className="btn-outline">Shop all pieces</Link></div>
      </section>

      <section aria-labelledby="atelier" className="on-dark mt-16 bg-chocolate px-gutter py-16 text-ivory md:py-24">
        <p className="text-[12px] uppercase tracking-[0.2em] text-champagne">Our story</p>
        <h2 id="atelier" className="mt-3 text-[44px] md:text-[64px]">The atelier</h2>
        <p className="mt-5 max-w-[34ch] text-[15px] md:max-w-[52ch] md:text-[17px] leading-relaxed text-ivory/80">{atelier?.text && atelier.text.length > 40 ? atelier.text.slice(0, 280) : ATELIER_FALLBACK}</p>
      </section>

      <TrustStrip />
    </div>
  );
}
