import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { TabBar } from "@/components/TabBar";
import { DesktopHeader } from "@/components/DesktopHeader";

const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-cormorant", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: { default: "ZAEYRA — Leather goods", template: "%s — ZAEYRA" },
  description: "Premium European-style leather goods, made to be carried for years.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#FAF7F3" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable}`}>
      <body>
        <Providers>
          <div className="relative mx-auto min-h-dvh w-full max-w-[1440px] bg-ivory">
            <DesktopHeader />
            <main id="main">{children}</main>
            <TabBar />
          </div>
        </Providers>
      </body>
    </html>
  );
}
