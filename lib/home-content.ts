/**
 * Editable homepage, header and footer content.
 *
 * `null` means "not supplied yet". In development those spots show the design's bracketed placeholder so
 * the layout can be reviewed; in production they are left out, so shoppers never see unfinished or invented content.
 */
export const SHOW_PLACEHOLDERS = process.env.NODE_ENV !== "production";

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

export const NAV = [
  { href: "/shop/bags", label: "Bags" },
  { href: "/shop/wallets", label: "Wallets" },
  { href: "/shop/belts", label: "Belts" },
  { href: "/shop/small-goods", label: "Small goods" },
  { href: "/#craft", label: "Our story" },
];
export const CARE_LINKS = [
  { href: "/#care", label: "Care guide" },
  { href: "/#care", label: "Repairs" },
  { href: "/#delivery", label: "Delivery" },
  { href: "/#returns", label: "Returns" },
];

export const CONTACT = {
  /** e.g. "WhatsApp +92 …" */
  line: null as string | null,
  /** e.g. "Lahore, Pakistan" */
  address: null as string | null,
};

export const HOME = {
  announcement: "Free delivery over PKR 15,000 · Complimentary repairs",
  /** Set a Photo (e.g. { src: "/images/hero.jpg", alt: "…" }) to replace the product photo used in each slot. */
  photos: {
    hero: { src: "/hero.webp", alt: "Tan full-grain leather tote, close view of the stitching" } as Photo | null,
    bags: { src: "/briefcase-in-use.webp", alt: "Woman leaving an office building with a cognac ZAEYRA briefcase" } as Photo | null,
    wallets: { src: "/bifold-front.webp", alt: "Tan ZAEYRA leather bifold wallet" } as Photo | null,
    belts: null as Photo | null,
    travel: { src: "/laptop-bag-in-use.webp", alt: "Man walking through an office with an espresso ZAEYRA laptop bag" } as Photo | null,
    smallGoods: null as Photo | null,
    craft: null as Photo | null,
  },
  fallbackSlugs: {
    hero: "arden-top-handle", bags: "mercer-tote", wallets: "harrow-bifold-wallet", belts: "sable-belt",
    travel: "weekender", smallGoods: "slim-card-holder", craft: "lune-shoulder",
  },
  /** The four "New in" pieces. Missing slugs are topped up with the newest products. */
  newIn: ["mercer-tote", "lune-shoulder", "harrow-bifold-wallet", "sable-belt"],
  reels: [
    { title: null, video: null, poster: null, productSlug: "mercer-tote" },
    { title: null, video: null, poster: null, productSlug: "harrow-bifold-wallet" },
    { title: null, video: null, poster: null, productSlug: "sable-belt" },
    { title: null, video: null, poster: null, productSlug: "lune-shoulder" },
    { title: null, video: null, poster: null, productSlug: "arden-mini" },
  ] as Reel[],
  craft: {
    story: null as string | null,
    specs: [
      { label: "Hide", value: null as string | null, placeholder: "[LEATHER TYPE & ORIGIN]" },
      { label: "Stitch", value: null as string | null, placeholder: "[STITCHING METHOD]" },
      { label: "Finish", value: null as string | null, placeholder: "[EDGE & HARDWARE]" },
    ],
  },
};
