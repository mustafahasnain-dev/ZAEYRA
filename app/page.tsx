import Link from "next/link";
import type { Metadata } from "next";
import { getProductBySlug, getProducts, getReviews, type ProductDetail } from "@/lib/woo";
import { CONTACT, HOME, NAV, SHOW_PLACEHOLDERS, type Photo } from "@/lib/home-content";
import { formatPKR } from "@/lib/format";
import { SITE } from "@/lib/site";
import { ErrorState } from "@/components/States";
import { HomeCard } from "@/components/home/HomeCard";
import { Newsletter } from "@/components/home/Newsletter";
import { SectionRule, Slot, Stars } from "@/components/home/Parts";
import { Reels, type ReelItem } from "@/components/home/Reels";

export const revalidate = 600;
export const metadata: Metadata = { title: { absolute: "ZAEYRA — Leather goods" } };

const WRAP = "mx-auto max-w-[1320px] lg:px-10";
const H2 = "text-[36px] leading-[1.1] lg:text-[56px] lg:leading-[1.05]";
const MARQUEE = "Full-grain leather ◆ Hand-finished edges ◆ Built to be repaired ◆ Designed to age ◆ ";

/** Large picture link used by the category tiles and collections. */
function Tile({ href, title, cta, photo, sizes, className }: { href: string; title: string; cta: string; photo: Photo | null; sizes: string; className: string }) {
  return (
    <Link href={href} className={`z-tile relative block overflow-hidden text-[#f3eee6] ${className}`}>
      <Slot photo={photo} toned sizes={sizes} className="z-im" />
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0f0b08]/85 to-transparent px-5 pb-5 pt-[90px] lg:px-7 lg:pb-7">
        <span className="block font-serif text-[30px] leading-tight lg:text-[42px]">{title}</span>
        <span className="mt-1.5 block text-[12px] uppercase tracking-[0.2em] text-[#e8decf]">{cta} <span className="z-arr">→</span></span>
      </span>
    </Link>
  );
}

const icon = { width: 28, height: 28, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.3, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export default async function HomePage() {
  const [products, reviews] = await Promise.all([getProducts().catch(() => null), getReviews().catch(() => [])]);
  if (!products) return <div className="pb-16 pt-24"><ErrorState message="The collection is unavailable right now." /></div>;

  const bySlug = (slug: string) => products.find((p) => p.slug === slug);
  const photo = (slot: keyof typeof HOME.photos): Photo | null => {
    const image = bySlug(HOME.fallbackSlugs[slot])?.image;
    return HOME.photos[slot] ?? (image ? { src: image.src, alt: image.alt } : null);
  };

  const newest = [...products].sort((a, b) => b.id - a.id).map((p) => p.slug);
  const newSlugs = [...new Set([...HOME.newIn.filter(bySlug), ...newest])].slice(0, 4);
  const newIn = (await Promise.all(newSlugs.map((s) => getProductBySlug(s).catch(() => null)))).filter((p): p is ProductDetail => !!p);

  const reels: ReelItem[] = HOME.reels.flatMap((r, i) => {
    const product = bySlug(r.productSlug);
    if (!product || (!r.video && !SHOW_PLACEHOLDERS)) return [];
    return [{ title: r.title ?? (SHOW_PLACEHOLDERS ? `[REEL ${i + 1} TITLE]` : product.name), video: r.video, poster: r.poster, product }];
  });

  const average = reviews.length ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10 : 0;
  const specs = HOME.craft.specs.filter((s) => s.value || SHOW_PLACEHOLDERS);
  const story = HOME.craft.story ?? (SHOW_PLACEHOLDERS ? "[YOUR STORY: where the leather is sourced, who stitches it, how long each piece takes.]" : "");
  const contact = CONTACT.line ?? (SHOW_PLACEHOLDERS ? "[WHATSAPP / PHONE / EMAIL]" : null);
  const showReviews = reviews.length > 0 || SHOW_PLACEHOLDERS;
  let n = 0; // section numbers stay in sequence when a section is left out

  const promises = [
    { id: "delivery", title: "Delivery", body: `${formatPKR(SITE.deliveryFee)} across Pakistan, free over ${formatPKR(SITE.freeDeliveryOver)}. Cash on delivery available.`, d: <><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" /><circle cx="7" cy="17.5" r="1.5" /><circle cx="17" cy="17.5" r="1.5" /></> },
    { id: "returns", title: "Returns", body: "Exchange within 14 days, unused and in the original packaging.", d: <><path d="M4 12a8 8 0 0114-5.3M20 12a8 8 0 01-14 5.3" /><path d="M18 3v4h-4M6 21v-4h4" /></> },
    { id: "care", title: "Lifetime care", body: "Complimentary repairs. Wipe with a soft dry cloth and keep away from prolonged water.", d: <><path d="M14 4l6 6-9 9H5v-6z" /><path d="M12 6l6 6" /></> },
    { id: "contact", title: "Speak to us", body: contact ? `${contact}. A real person, not a chatbot.` : "A real person, not a chatbot.", d: <path d="M4 5h16v11H9l-5 4z" /> },
  ];

  return (
    <div className="z z-home bg-z-bg text-z-ink">
      {/* Hero */}
      <section className="relative h-[660px] overflow-hidden bg-z-tb2 text-[#f3eee6] lg:mt-3 lg:h-[min(760px,calc(100dvh-140px))] lg:min-h-[600px]">
        <div className="absolute inset-0 lg:left-[38%]"><div className="z-kb absolute inset-0"><Slot photo={photo("hero")} toned priority sizes="(min-width: 1024px) 62vw, 100vw" /></div></div>
        <div aria-hidden className="absolute inset-0 hidden bg-[linear-gradient(90deg,#17120e_38%,rgba(23,18,14,.72)_52%,rgba(23,18,14,0)_82%)] lg:block" />
        <span aria-hidden className="absolute right-5 top-5 flex h-[52px] w-[52px] items-center justify-center rounded-full border border-dashed border-[#e3c9a4] font-serif text-[26px] lg:bottom-10 lg:right-10 lg:top-auto lg:h-[88px] lg:w-[88px] lg:text-[44px]">Z</span>
        <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(0deg,rgba(15,11,8,.95)_0%,rgba(15,11,8,.72)_60%,rgba(15,11,8,0)_100%)] px-6 pb-9 pt-[120px] lg:inset-y-0 lg:mx-auto lg:flex lg:max-w-[1320px] lg:flex-col lg:justify-center lg:bg-none lg:px-10 lg:py-0">
          <p className="z-up mb-3.5 text-[12px] uppercase tracking-[0.24em] text-[#e3c9a4] lg:mb-[22px] lg:text-[13px] lg:tracking-[0.28em]">The Autumn Edit</p>
          <h1 className="z-up text-[46px] leading-[1.04] [animation-delay:.15s] lg:text-[80px] lg:leading-none xl:text-[92px]">Made slowly.<br />Carried for decades.</h1>
          <p className="z-up mb-[26px] mt-4 max-w-[300px] text-[16px] leading-[1.55] text-[#e8decf] [animation-delay:.3s] lg:mb-9 lg:mt-7 lg:max-w-[460px] lg:text-[19px] lg:leading-[1.6]">Full-grain leather, cut and finished by hand. Objects that deepen with every year you own them.</p>
          <div className="z-up flex gap-4 [animation-delay:.45s]">
            <Link href="/shop/all" className="z-btn h-[52px] w-full bg-z-bg font-medium text-z-dark lg:h-14 lg:w-auto lg:px-10">Shop the collection</Link>
            <Link href="/#craft" className="z-btn !hidden h-14 border border-[#f3eee6] px-9 lg:!inline-flex">Our story</Link>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section aria-label="Shopping with us" className="border-b border-z-line bg-z-alt">
        <ul className={`${WRAP} grid grid-cols-3 text-center text-[12px] leading-[1.35] lg:text-[14px]`}>
          {[
            ...(reviews.length ? [{ k: "r", a: <Stars value={average} />, b: `${average} · ${reviews.length} review${reviews.length > 1 ? "s" : ""}` }] : [{ k: "c", a: "Cash on delivery", b: "pay when it arrives" }]),
            { k: "d", a: "Free delivery", b: `over ${formatPKR(SITE.freeDeliveryOver)}` },
            { k: "x", a: "Easy exchange", b: "within 14 days" },
          ].map((t, i) => (
            <li key={t.k} className={`px-1.5 py-3.5 lg:py-5 ${i ? "border-l border-z-line" : ""}`}><span className="block text-[13px] lg:inline lg:text-[14px]">{t.a}</span> <span className="mt-0.5 block text-z-muted lg:ml-1 lg:inline">{t.b}</span></li>
          ))}
        </ul>
      </section>

      {/* Marquee */}
      <div className="flex h-[52px] items-center overflow-hidden bg-z-dark text-z-dmuted lg:h-16">
        <p className="sr-only">Full-grain leather. Hand-finished edges. Built to be repaired. Designed to age.</p>
        <div aria-hidden className="z-mq whitespace-nowrap text-[12px] uppercase tracking-[0.22em] lg:text-[13px] lg:tracking-[0.26em]"><span className="pr-10">{MARQUEE.repeat(3)}</span><span className="pr-10">{MARQUEE.repeat(3)}</span></div>
      </div>

      {/* Categories: chips on phones, picture tiles on desktop */}
      <nav aria-label="Shop by category" className="pt-9 lg:hidden">
        <ul className="z-snap gap-2.5 px-6">
          {[...NAV.slice(0, 4), { href: "/shop/gifts", label: "Gifts" }].map((c) => <li key={c.label} className="flex-none"><Link href={c.href} className="flex h-12 items-center border border-z-ink px-6 text-[14px] tracking-[0.08em]">{c.label}</Link></li>)}
        </ul>
      </nav>
      <section aria-label="Shop by category" className={`${WRAP} hidden pb-6 pt-24 lg:block`}>
        <div className="grid grid-cols-3 gap-6">
          <Tile href="/shop/bags" title="Bags" cta="Shop bags" photo={photo("bags")} sizes="420px" className="h-[560px]" />
          <Tile href="/shop/wallets" title="Wallets" cta="Shop wallets" photo={photo("wallets")} sizes="420px" className="h-[560px]" />
          <Tile href="/shop/belts" title="Belts" cta="Shop belts" photo={photo("belts")} sizes="420px" className="h-[560px]" />
        </div>
      </section>

      {/* New in */}
      <section aria-labelledby="new-in" className={`${WRAP} px-5 pb-5 pt-11 lg:pb-6 lg:pt-20`}>
        <SectionRule n={++n} className="px-1 lg:px-0" />
        <div className="flex items-end justify-between px-1 pb-[26px] pt-3.5 lg:px-0 lg:pb-10 lg:pt-[18px]">
          <div><h2 id="new-in" className={H2}>New in</h2><p className="mt-2 text-[15px] text-z-muted lg:mt-2.5 lg:text-[17px]">Four pieces, one hide each, finished this season.</p></div>
          <Link href="/shop/all" className="hidden h-9 items-center border-b border-z-ink text-[13px] uppercase tracking-[0.2em] lg:flex">View all</Link>
        </div>
        <ul className="grid grid-cols-2 gap-x-3 gap-y-8 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-7">{newIn.map((p, i) => <HomeCard key={p.id} product={p} isNew={i < 2} />)}</ul>
        <Link href="/shop/all" className="z-btn mt-10 h-[52px] w-full border border-z-ink lg:!hidden">View all</Link>
      </section>

      {/* Reels */}
      {reels.length > 0 && (
        <section aria-labelledby="reels" className={`${WRAP} pb-2 pt-14 lg:pb-0 lg:pt-24`}>
          <div className="px-6 pb-6 lg:px-0 lg:pb-10">
            <SectionRule n={++n} />
            <h2 id="reels" className={`${H2} mt-3.5 lg:mt-[18px]`}>See it in real life</h2>
            <p className="mt-2 text-[15px] text-z-muted lg:mt-2.5 lg:text-[17px]">Watch a reel, then shop the piece without leaving the page.</p>
          </div>
          <Reels reels={reels} />
        </section>
      )}

      {/* Reviews: real WooCommerce reviews; the design's bracketed cards appear in development only */}
      {showReviews && (
        <section aria-labelledby="reviews" className="mt-12 bg-z-alt pb-12 pt-14 lg:mt-24 lg:py-[88px]">
          <div className={WRAP}>
            <div className="px-6 pb-6 lg:px-0 lg:pb-11">
              <SectionRule n={++n} />
              <h2 id="reviews" className={`${H2} mb-[18px] mt-3.5 lg:mb-5 lg:mt-[18px]`}>Loved by our customers</h2>
              <div className="flex items-center gap-4 lg:gap-5">
                <p className="font-serif text-[60px] leading-none lg:text-[64px]">{reviews.length ? average : "[X.X]"}</p>
                <div>{reviews.length ? <Stars value={average} className="text-[18px] lg:text-[20px]" /> : <span aria-hidden className="text-[18px] tracking-[3px] text-z-accent">★★★★★</span>}<p className="mt-1 text-[14px] text-z-muted lg:text-[15px]">{reviews.length || "[N]"} customer reviews</p></div>
              </div>
            </div>
            <ul className="z-snap gap-3 scroll-px-6 px-6 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0">
              {(reviews.length ? reviews.slice(0, 6) : [1, 2, 3].map((id) => ({ id, name: "[NAME], [CITY]", product: "[PRODUCT]", rating: 5, text: "[A REAL CUSTOMER REVIEW GOES HERE, TWO TO THREE LINES LONG.]", verified: true }))).map((r) => (
                <li key={r.id} className="w-[300px] flex-none snap-start border border-z-line bg-z-bg p-[22px] lg:w-auto lg:p-8">
                  <Stars value={r.rating} className="text-[15px]" />
                  <p className="mb-2 mt-2.5 font-serif text-[22px] leading-[1.2] lg:text-[26px]">{r.product}</p>
                  <p className="mb-[18px] line-clamp-6 text-[15px] leading-[1.6] text-z-muted lg:text-[16px]">{r.text}</p>
                  <p className="text-[15px]">{r.name}</p>
                  {r.verified && <p className="mt-1 flex items-center gap-1.5 text-[12px] text-z-accent lg:text-[13px]"><svg {...icon} width={14} height={14} strokeWidth={2}><circle cx="12" cy="12" r="9" /><path d="M8 12.5l3 3 5-6" /></svg>Verified purchase</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Craft story */}
      <section id="craft" aria-labelledby="craft-title" className={`bg-z-dark text-z-dink ${showReviews ? "" : "mt-9 lg:mt-24"}`}>
        <div className="mx-auto max-w-[1320px] flex flex-col px-6 pb-12 pt-14 lg:grid lg:grid-cols-2 lg:items-center lg:gap-[88px] lg:px-10 lg:py-20">
          <div className="contents lg:order-2 lg:block">
            <SectionRule n={++n} label="The craft" dark className="mb-4 lg:mb-6" />
            <h2 id="craft-title" className="mb-5 text-[40px] leading-[1.06] lg:mb-7 lg:text-[64px]">Leather that<br />remembers you</h2>
            <p className="mb-7 max-w-[520px] text-[16px] leading-[1.65] text-z-dmuted lg:mb-9 lg:text-[18px]">Every ZAEYRA piece begins with a single hide, chosen for its grain. {story}</p>
            {specs.length > 0 && (
              <dl className="order-2 mb-5 mt-8 max-w-[520px] border-t border-[#4a3d32] lg:mb-8 lg:mt-0">
                {specs.map((s) => <div key={s.label} className="flex items-baseline justify-between gap-4 border-b border-[#4a3d32] py-[18px]"><dt className="text-[13px] uppercase tracking-[0.18em] text-z-accentd">{s.label}</dt><dd className="text-right text-[15px] text-z-dmuted lg:text-[16px]">{s.value ?? s.placeholder}</dd></div>)}
              </dl>
            )}
            <Link href="/shop/all" className="order-3 flex h-12 w-fit items-center border-b border-z-accentd text-[13px] uppercase tracking-[0.2em]">See the pieces</Link>
          </div>
          <div className="relative order-1">
            <div className="relative aspect-[4/5] overflow-hidden"><Slot photo={photo("craft")} toned sizes="(min-width: 1024px) 576px, 100vw" imgClass="origin-[45%_70%] scale-[1.9]" /></div>
            <span aria-hidden className="absolute -left-3 bottom-7 flex h-[72px] w-[72px] items-center justify-center rounded-full border border-dashed border-z-accentd bg-z-dark font-serif text-[34px] text-z-accentd lg:-right-9 lg:bottom-12 lg:left-auto lg:h-24 lg:w-24 lg:text-[48px]">Z</span>
          </div>
        </div>
      </section>

      {/* Collections */}
      <section aria-labelledby="collections" className={`${WRAP} px-5 pb-3 pt-14 lg:pb-6 lg:pt-24`}>
        <SectionRule n={++n} className="px-1 lg:px-0" />
        <h2 id="collections" className={`${H2} px-1 pb-6 pt-3.5 lg:px-0 lg:pb-10 lg:pt-[18px]`}>Collections</h2>
        <div className="grid gap-3 lg:grid-cols-[7fr_5fr] lg:gap-6">
          <Tile href="/shop/travel" title="The Travel Edit" cta="Explore" photo={photo("travel")} sizes="(min-width: 1024px) 720px, 100vw" className="h-[360px] lg:h-[620px]" />
          <Tile href="/shop/small-goods" title="Small Goods" cta="Explore" photo={photo("smallGoods")} sizes="(min-width: 1024px) 520px, 100vw" className="h-[360px] lg:h-[620px]" />
        </div>
      </section>

      {/* Promise */}
      <section aria-labelledby="promise" className={`${WRAP} px-6 pb-10 pt-12 lg:pb-24 lg:pt-20`}>
        <h2 id="promise" className="sr-only">The ZAEYRA promise</h2>
        <SectionRule n={++n} label="The ZAEYRA promise" className="mb-2 lg:mb-10" />
        <ul className="lg:grid lg:grid-cols-4 lg:gap-10">
          {promises.map((p) => (
            <li key={p.id} id={p.id} className="flex items-start gap-4 border-b border-z-line py-5 last:border-0 lg:block lg:border-0 lg:py-0">
              <svg {...icon} className="mt-0.5 flex-none text-z-accent">{p.d}</svg>
              <div><h3 className="!font-jost text-[16px] lg:mt-4 lg:text-[18px]">{p.title}</h3><p className="mt-[3px] text-[14px] leading-[1.5] text-z-muted lg:mt-1.5 lg:text-[15px]">{p.body}</p></div>
            </li>
          ))}
        </ul>
      </section>

      {/* Newsletter */}
      <section aria-labelledby="newsletter" className="bg-z-alt">
        <div className="mx-auto max-w-[1320px] px-6 py-11 lg:grid lg:grid-cols-2 lg:items-center lg:gap-20 lg:px-10 lg:py-[72px]">
          <div><h2 id="newsletter" className="text-[32px] leading-[1.1] lg:text-[48px]">Be the first to know</h2><p className="mb-5 mt-2.5 max-w-[440px] text-[15px] leading-[1.55] text-z-muted lg:mb-0 lg:text-[17px]">New pieces and care notes, only when there is something worth saying.</p></div>
          <Newsletter />
        </div>
      </section>
    </div>
  );
}
