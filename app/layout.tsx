import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans, Parisienne } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { BottomBar } from "@/components/BottomBar";
import { Panels } from "@/components/Panels";
import { getProducts } from "@/lib/woo/products";
import { HOME } from "@/lib/home-content";
import type { ReelItem } from "@/components/ReelsViewer";

const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-cormorant", display: "swap" });
const sans = DM_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const script = Parisienne({ subsets: ["latin"], weight: "400", variable: "--font-script", display: "swap" });

export const metadata: Metadata = {
  title: { default: "ZAEYRA — Leather goods", template: "%s — ZAEYRA" },
  description: "Premium European-style leather goods, made to be carried for years.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#17120E" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Suggestions for the bag and the story viewer. The site still works if they cannot be fetched.
  const products = await getProducts().catch(() => []);
  const picks = [...products].sort((a, b) => b.id - a.id).filter((p) => p.image).slice(0, 12).map((p) => ({ slug: p.slug, name: p.name, image: p.image }));
  const reels: ReelItem[] = HOME.reels.flatMap((r) => {
    const p = products.find((x) => x.slug === r.productSlug);
    return p ? [{ slug: p.slug, name: r.title ?? p.name, price: p.price, priceMax: p.priceMax, image: r.poster ?? p.image?.src ?? null, video: r.video }] : [];
  });
  return (
    <html lang="en" className={`${cormorant.variable} ${sans.variable} ${script.variable}`}>
      <body>
        <Providers>
          <div className="relative flex min-h-dvh w-full flex-col bg-ivory">
            <SiteHeader reelCover={reels[0]?.image} />
            <main id="main" className="w-full flex-1">{children}</main>
            <SiteFooter />
            <BottomBar />
            <Panels picks={picks} reels={reels} />
          </div>
        </Providers>
      </body>
    </html>
  );
}
