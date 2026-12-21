const nf = new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 });

/** 38500 -> "PKR 38,500". */
export function formatPKR(amount: number): string {
  return `PKR ${nf.format(Math.round(amount))}`;
}

export function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&#8217;|&rsquo;/g, "’")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#?\w+;/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export const FREE_DELIVERY_THRESHOLD = 15000;
export const DELIVERY_FEE = 500;
