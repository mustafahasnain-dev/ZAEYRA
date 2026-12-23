export const SITE = {
  name: "ZAEYRA",
  freeDeliveryOver: 15000,
  /** Shown in copy only. The amount charged comes from the WooCommerce delivery zone, so keep the two the same. */
  deliveryFee: 250,
};

/** Swatch colours for leather names. Product data supplies only the names. */
export const LEATHER_SWATCH: Record<string, string> = {
  oxblood: "#5b1722",
  cognac: "#9a5a2c",
  noir: "#1c1613",
  tan: "#b78d5b",
  taupe: "#8c7d70",
};
export const swatchFor = (name: string) => LEATHER_SWATCH[name.toLowerCase().split(/[ /]/)[0]] ?? "#8c7d70";
