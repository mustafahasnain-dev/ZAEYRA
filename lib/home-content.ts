/**
 * Editable homepage, header and footer content.
 * `null` means "not supplied yet"; those spots are left out, so shoppers never see unfinished or invented content.
 */
export interface Photo { src: string; alt: string }
export interface Reel { title: string | null; video: string | null; poster: string | null; productSlug: string }

/** Virtual shop pages that combine WooCommerce categories: /shop/bags, /shop/wallets … */
export const GROUPS: Record<string, { title: string; categories: string[] }> = {
  bags: { title: "Bags", categories: ["womens-handbags"] },
  wallets: { title: "Wallets", categories: ["womens-wallets", "mens-wallets"] },
  "small-goods": { title: "Small goods", categories: ["card-holders", "other-leather-accessories", "laptop-sleeves"] },
  gifts: { title: "Gifts", categories: ["card-holders", "other-leather-accessories", "womens-wallets", "mens-wallets"] },
  travel: { title: "The Travel Edit", categories: ["travel-accessories", "laptop-sleeves"] },
};


export const CONTACT = {
  /** e.g. "WhatsApp +92 …" */
  line: "WhatsApp +92 334 3351778" as string | null,
  /** e.g. "Lahore, Pakistan" */
  address: null as string | null,
  /** With country code, e.g. "+92 300 0000000". Switches on Call and WhatsApp in the menu. */
  phone: "+92 334 3351778" as string | null,
};

export interface HeroSlide {
  collection: string; title: [string, string]; name: string; price: number | null; href: string;
  image: string; imageAlt: string; detail: string; model: string; modelAlt: string;
  /** Phone hero: a wide crop with the piece low in the frame. */
  phoneImage: string;
}
/** Add more slides to switch on Prev / Next. TEMPORARY name and price (from the mockup): match a real product before going live. */
export const HERO_SLIDES: HeroSlide[] = [{
  collection: "Collection — 001", title: ["Timeless", "Essentials."], name: "The Satchel", price: 27900, href: "/shop/bags", phoneImage: "/hero/satchel-wall.webp",
  image: "/hero/satchel.webp", imageAlt: "Cognac suede satchel with two buckled straps",
  detail: "/hero/satchel-detail.webp", model: "/hero/satchel-man.webp", modelAlt: "Man in a grey suit carrying the satchel",
}];

/** One tab of the "Shop by moment" panel. */
export interface Moment { tab: string; title: string; text: string; href: string; photo: Photo; position?: string }
export interface HomeCardLink { href: string; title: string; photo: Photo | null; /** Used when there is no photo: this product's own picture. */ product?: string }

export const HOME = {
  /** Four large cards under the hero. */
  categories: [
    { href: "/shop/bags", title: "Bags", photo: { src: "/briefcase-in-use.webp", alt: "Woman leaving an office building with a cognac ZAEYRA briefcase" } },
    { href: "/shop/wallets", title: "Wallets", photo: { src: "/bifold-front.webp", alt: "Tan ZAEYRA leather bifold wallet" } },
    { href: "/shop/belts", title: "Belts", photo: null, product: "sable-belt" },
    { href: "/shop/small-goods", title: "Small Goods", photo: null, product: "slim-card-holder" },
  ] as HomeCardLink[],
  /** The four featured pieces. Missing slugs are topped up with the newest products. */
  newIn: ["mercer-tote", "lune-shoulder", "arden-mini", "weekender"],
  moments: [
    { tab: "Workday", title: "Ready for the workday", text: "Structured pieces that hold a laptop, a notebook and the rest of the day without losing their shape.", href: "/shop/laptop-sleeves", photo: { src: "/briefcase-in-use.webp", alt: "Woman in a navy suit carrying a cognac briefcase" }, position: "50% 25%" },
    { tab: "Travel", title: "Made to go further", text: "A weekend bag, a passport cover and room for everything in between.", href: "/shop/travel", photo: { src: "/laptop-bag-in-use.webp", alt: "Man walking through an office with an espresso shoulder bag" }, position: "50% 20%" },
    { tab: "Desk", title: "Everything in its place", text: "Sleeves, card holders and small leather goods that keep the essentials close at hand.", href: "/shop/small-goods", photo: { src: "/briefcase-open.webp", alt: "Open leather briefcase with a laptop, notebook and pen" } },
  ] as Moment[],
  look: { photo: { src: "/hero.webp", alt: "Tan full-grain leather tote, close view of the stitching" } as Photo, products: ["mercer-tote", "harrow-cardcase-wallet", "reversible-belt"] },
  occasions: [
    { href: "/shop/womens-handbags", title: "Everyday", photo: null, product: "mercer-tote" },
    { href: "/shop/laptop-sleeves", title: "Work", photo: { src: "/briefcase-front.webp", alt: "Cognac leather briefcase" } },
    { href: "/shop/travel", title: "Travel", photo: null, product: "weekender" },
    { href: "/shop/gifts", title: "Gifts", photo: null, product: "leather-key-fob" },
  ] as HomeCardLink[],
  /** Drifting row at the end of the page. Customer photographs work well here. */
  drift: [
    { href: "/shop/bags", title: "Shop bags", photo: { src: "/hero/satchel-man.webp", alt: "Man in a grey suit carrying the satchel" } },
    { href: "/shop/bags", title: "Shop bags", photo: { src: "/laptop-bag-front.webp", alt: "Espresso leather laptop bag" } },
    { href: "/shop/bags", title: "Shop bags", photo: { src: "/briefcase-in-use.webp", alt: "Woman carrying a cognac briefcase" } },
    { href: "/shop/bags", title: "Shop bags", photo: { src: "/hero/satchel.webp", alt: "Cognac satchel in soft light" } },
    { href: "/shop/travel", title: "Shop travel", photo: { src: "/laptop-bag-in-use.webp", alt: "Man carrying an espresso shoulder bag" } },
    { href: "/shop/wallets", title: "Shop wallets", photo: { src: "/bifold-front.webp", alt: "Tan bifold wallet" } },
  ] as HomeCardLink[],
  /** Stories behind the "Shop reels" button in the header. Without a video the piece's photograph is shown. */
  reels: [
    { title: null, video: null, poster: null, productSlug: "mercer-tote" },
    { title: null, video: null, poster: null, productSlug: "harrow-bifold-wallet" },
    { title: null, video: null, poster: null, productSlug: "sable-belt" },
    { title: null, video: null, poster: null, productSlug: "lune-shoulder" },
    { title: null, video: null, poster: null, productSlug: "arden-mini" },
  ] as Reel[],
  /** Set to add a paragraph to Our story on the help page. */
  story: null as string | null,
};

const digits = CONTACT.phone?.replace(/\D/g, "");
export const telLink = () => (digits ? `tel:+${digits}` : "/help#contact");
/** WhatsApp chat, optionally with the first message written. */
export const waLink = (text = "") => (digits ? `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}` : "/help#contact");
