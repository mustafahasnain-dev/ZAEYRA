import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategories, getCategoryBySlug, getProducts } from "@/lib/woo";
import { GROUPS } from "@/lib/home-content";
import { CategoryBrowser } from "@/components/CategoryBrowser";
import { ErrorState } from "@/components/States";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: slug === "all" ? "All pieces" : GROUPS[slug]?.title ?? (await getCategoryBySlug(slug).catch(() => null))?.name ?? "Shop" };
}

export async function generateStaticParams() {
  try { return [...(await getCategories()).map((c) => c.slug), ...Object.keys(GROUPS), "all"].map((slug) => ({ slug })); } catch { return []; }
}

/** Screen 4 — Category page. */
export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  let title = "All pieces";
  let products;
  try {
    if (slug === "all") products = await getProducts();
    else if (GROUPS[slug]) {
      const group = GROUPS[slug];
      title = group.title;
      products = (await getProducts()).filter((p) => p.categories.some((c) => group.categories.includes(c.slug)));
    } else {
      const cat = await getCategoryBySlug(slug);
      if (!cat) notFound();
      title = cat.name;
      products = await getProducts({ category: cat.id });
    }
  } catch (e) {
    if ((e as { digest?: string }).digest?.startsWith("NEXT_")) throw e;
    return <div className="pb-16"><ErrorState message="This category couldn’t be loaded." /></div>;
  }

  const collections = [{ slug: "all", title: "Shop all" }, { slug: "bags", title: "Bags" }, { slug: "wallets", title: "Wallets" }, { slug: "belts", title: "Belts" }, { slug: "small-goods", title: "Small goods" }, { slug: "travel", title: "Travel" }, { slug: "gifts", title: "Gifts" }];
  // A single WooCommerce category that is not in the list still gets its own chip.
  if (!collections.some((c) => c.slug === slug)) collections.push({ slug, title });
  return <CategoryBrowser key={slug} title={title} products={products} collections={collections} current={slug} />;
}
