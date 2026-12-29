import type { Review } from "@/lib/woo";
import { waLink } from "@/lib/home-content";
import { Reveal } from "./Motion";

function Stars({ value }: { value: number }) {
  const full = Math.round(value);
  return <span role="img" aria-label={`Rated ${value} out of 5`} className="text-[18px] tracking-[2px] text-z-accent">{"★".repeat(full)}<span className="opacity-25">{"★".repeat(5 - full)}</span></span>;
}

/** Real WooCommerce reviews of this piece only. */
export function ProductReviews({ name, reviews }: { name: string; reviews: Review[] }) {
  const average = reviews.length ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10 : 0;
  return (
    <section aria-labelledby="reviews" className="px-4 pt-10 lg:px-7">
      {reviews.length > 0 && (
        <Reveal className="mb-9 flex flex-col items-center justify-center gap-3 text-z-accent lg:flex-row lg:gap-4 lg:divide-x lg:divide-z-accent">
          <p className="flex items-center gap-3 text-[24px] font-semibold">{average}<Stars value={average} /></p>
          <p className="text-[15px] tracking-[-0.03em] lg:pl-4">{average} out of 5 stars based on {reviews.length} review{reviews.length > 1 ? "s" : ""}</p>
        </Reveal>
      )}
      <Reveal>
        <h2 id="reviews" className="font-sans text-[19px] tracking-[-0.03em] max-lg:text-center">Customer reviews</h2>
        {reviews.length ? (
          <ul className="mt-5 grid gap-2.5 md:grid-cols-3">{reviews.slice(0, 6).map((r) => <li key={r.id} className="rounded-[20px] bg-z-alt p-5"><Stars value={r.rating} /><p className="mt-2 text-[14px] leading-[1.55]">{r.text}</p><p className="mt-3 text-[13px] font-medium">{r.name}{r.verified && <span className="ml-2 font-normal text-z-accent">Verified purchase</span>}</p></li>)}</ul>
        ) : (
          <div className="mt-5 text-center"><p className="text-[14px]">Be the first to review this piece</p><a href={waLink(`Hello ZAEYRA, I would like to review the ${name}.`)} className="pill mt-3 h-10 !rounded-[8px] px-4 text-[14px]">Send us a review</a></div>
        )}
      </Reveal>
    </section>
  );
}
