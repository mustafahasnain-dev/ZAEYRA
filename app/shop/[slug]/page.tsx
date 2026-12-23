import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategories, getCategoryBySlug, getProducts } from "@/lib/woo";
import { GROUPS } from "@/lib/home-content";
import { PageHeader } from "@/components/PageHeader";
import { CategoryBrowser } from "@/components/CategoryBrowser";
import { EmptyState, ErrorState } from "@/components/States";
import { PageTitle } from "@/components/PageTitle";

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
    return <div className="pb-16"><PageHeader back="/shop" /><ErrorState message="This category couldn’t be loaded." /></div>;
  }

  return (
    <div className="pb-16">
      <PageHeader back="/shop" />
      <PageTitle>{title}</PageTitle>
      {products.length === 0 ? <EmptyState title="Coming soon" body="Pieces for this category are on their way." href="/shop" cta="Back to shop" /> : <CategoryBrowser products={products} />}
    </div>
  );
}
