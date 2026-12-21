import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategories, getCategoryBySlug, getProducts } from "@/lib/woo";
import { PageHeader } from "@/components/PageHeader";
import { CategoryBrowser } from "@/components/CategoryBrowser";
import { EmptyState, ErrorState } from "@/components/States";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: slug === "all" ? "All pieces" : (await getCategoryBySlug(slug).catch(() => null))?.name ?? "Shop" };
}

export async function generateStaticParams() {
  try { return (await getCategories()).map((c) => ({ slug: c.slug })); } catch { return []; }
}

/** Screen 4 — Category page. */
export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  let title = "All pieces";
  let products;
  try {
    if (slug === "all") products = await getProducts();
    else {
      const cat = await getCategoryBySlug(slug);
      if (!cat) notFound();
      title = cat.name;
      products = await getProducts({ category: cat.id });
    }
  } catch (e) {
    if ((e as { digest?: string }).digest?.startsWith("NEXT_")) throw e;
    return <div className="pb-32"><PageHeader back="/shop" /><ErrorState message="This category couldn’t be loaded." /></div>;
  }

  return (
    <div className="pb-32 md:pt-8">
      <PageHeader back="/shop" />
      <h1 className="px-gutter pb-5 pt-3 text-[44px] md:text-[64px]">{title}</h1>
      {products.length === 0 ? <EmptyState title="Coming soon" body="Pieces for this category are on their way." href="/shop" cta="Back to shop" /> : <CategoryBrowser products={products} />}
    </div>
  );
}
