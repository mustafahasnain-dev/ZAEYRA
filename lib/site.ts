const UPLOADS = "https://leading-lightskyblue-hawk-74.hostingersite.com/wp-content/uploads/2026/12";

export const SITE = {
  name: "ZAEYRA",
  // Static imagery. Swap for lifestyle photography when available (host must be in next.config remotePatterns).
  welcomeImage: { src: `${UPLOADS}/zr-wh-001-arden-top-handle.png`, alt: "Arden Top-Handle bag in oxblood leather" },
  heroSlug: "arden-top-handle",
  freeDeliveryOver: 15000,
};

export const TABS = [
  { href: "/home", label: "Home", icon: "home" },
  { href: "/shop", label: "Shop", icon: "shop" },
  { href: "/search", label: "Search", icon: "search" },
  { href: "/saved", label: "Saved", icon: "heart" },
  { href: "/account", label: "Account", icon: "user" },
] as const;

/** Swatch colours for leather names. Product data supplies only the names. */
export const LEATHER_SWATCH: Record<string, string> = {
  oxblood: "#5b1722",
  cognac: "#9a5a2c",
  noir: "#1c1613",
  tan: "#b78d5b",
  taupe: "#8c7d70",
};
export const swatchFor = (name: string) => LEATHER_SWATCH[name.toLowerCase().split(/[ /]/)[0]] ?? "#8c7d70";
