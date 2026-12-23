import { PreloadLink } from "./PreloadLink";
import type { Product } from "@/lib/woo/types";
import { ProductImage } from "./ProductImage";
import { Price } from "./Price";
import { HeartButton } from "./HeartButton";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  return (
    <li className="z-tile relative">
      <PreloadLink href={`/product/${product.slug}`} photos={product.images.slice(0, 2).map((i) => i.src)} className="block">
        <div className="aspect-[4/5] overflow-hidden">
          <ProductImage className="z-im" image={product.image} name={product.name} sizes="(max-width: 768px) 45vw, (max-width: 1280px) 30vw, 22vw" priority={priority} />
        </div>
        <h3 className="mt-3 font-serif text-[20px] leading-[1.2] lg:text-[24px]">{product.name}</h3>
        <p className="mt-1 text-[14px] lg:text-[15px]"><Price amount={product.price} max={product.priceMax} /></p>
        {!product.inStock && <p className="mt-0.5 text-[12px] text-error">Sold out</p>}
      </PreloadLink>
      <HeartButton product={product} className="absolute right-0 top-0" />
    </li>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-8 px-gutter md:grid-cols-3 md:gap-x-6 md:gap-y-12 lg:grid-cols-4">
      {products.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 2} />)}
    </ul>
  );
}
