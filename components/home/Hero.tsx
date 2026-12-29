"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/Icons";
import { Inter } from "next/font/google";
import type { HeroSlide } from "@/lib/home-content";
import { formatPKR } from "@/lib/format";

const sans = Inter({ subsets: ["latin"], display: "swap" });
const CREAM = "#ede5d8", COPPER = "#c98f57";

/**
 * Editorial hero. From `lg` up it is drawn on the design's 1600×797 canvas: positions are percentages and type is
 * sized in container units (1cqw = 16px of the design), so it scales exactly. Phones get a stacked version.
 */
export function Hero({ slides }: { slides: HeroSlide[] }) {
  const [i, setI] = useState(0);
  const s = slides[i];
  const step = (d: number) => setI((n) => (n + d + slides.length) % slides.length);
  const arrow = <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full border text-[20px] lg:h-[2.75cqw] lg:w-[2.75cqw] lg:text-[1.3cqw]" style={{ borderColor: COPPER }}>→</span>;
  const nav = "text-[11px] uppercase tracking-[0.2em] disabled:cursor-default lg:text-[0.8cqw] lg:[writing-mode:vertical-rl] lg:rotate-180";

  return (
    <section aria-label="Featured" className={`${sans.className} bg-[#17120e] [container-type:inline-size]`} style={{ color: CREAM }}>
      <Phone s={s} i={i} count={slides.length} onPick={setI} />
      <div className="relative hidden lg:block lg:aspect-[1600/797]">
        {/* Product */}
        <div className="relative mx-3 mt-3 aspect-[623/764] lg:absolute lg:left-[1.44%] lg:top-[0.13%] lg:m-0 lg:aspect-auto lg:h-[95.86%] lg:w-[38.94%]">
          <Image src={s.image} alt={s.imageAlt} fill priority sizes="(min-width: 1024px) 39vw, 1px" className="object-cover object-[50%_90%]" />
              <p className="absolute left-4 top-6 rotate-180 text-[11px] uppercase tracking-[0.16em] [text-shadow:0_0_8px_rgba(60,40,20,.55)] [writing-mode:vertical-rl] lg:left-[2.2cqw] lg:top-[7cqw] lg:text-[0.85cqw]">{s.collection}</p>
              <svg aria-hidden viewBox="0 0 200 200" className="absolute bottom-3 left-3 w-24 lg:w-[12cqw]" style={{ fill: "#9a5b2e" }}>
                <path id="stamp" d="M100 100m-78 0a78 78 0 1 1 156 0a78 78 0 1 1-156 0" fill="none" />
                <text fontSize="16"><textPath href="#stamp" textLength="478" lengthAdjust="spacing">ZAEYRA · HANDCRAFTED LEATHER GOODS ·</textPath></text>
              </svg>
        </div>

        {/* Headline */}
        <h1 className={`font-serif font-medium relative z-10 mt-5 px-5 text-[12.4vw] uppercase leading-[1] tracking-[0.06em] [text-shadow:0_1px_4px_rgba(23,18,14,.55),0_0_24px_rgba(23,18,14,.45)] sm:text-[72px] lg:absolute lg:left-[30.3%] lg:top-[14.2%] lg:m-0 lg:whitespace-nowrap lg:p-0 lg:text-[6.2cqw] lg:leading-[1.08]`}>
          {s.title[0]}<br />{s.title[1]}
        </h1>
        <span aria-hidden className="mx-5 mt-4 block h-1 lg:absolute lg:left-[34.6%] lg:top-[47.9%] lg:m-0 lg:h-[0.34cqw] lg:w-[36.1%]" style={{ background: COPPER }} />

        {/* Copy */}
        <div className="px-5 pt-7 lg:absolute lg:left-[44.4%] lg:top-[57%] lg:w-[27%] lg:p-0">
          <p className="text-[18px] font-semibold uppercase leading-[1.5] tracking-[0.1em] lg:text-[1.45cqw] lg:leading-[1.45]"><span style={{ color: COPPER }}>Handcrafted</span><br />Leather goods</p>
          <p className="mt-3 max-w-[340px] text-[15px] leading-[1.6] lg:mt-[1.1cqw] lg:max-w-none lg:text-[1.2cqw] lg:leading-[1.45]">Thoughtfully crafted leather essentials,<br className="hidden lg:block" /> designed to be part of your everyday life.</p>
          <Link href="/shop/all" className="mt-5 inline-flex min-h-touch items-center gap-5 text-[13px] font-medium uppercase tracking-[0.14em] lg:mt-[3cqw] lg:gap-[1.8cqw] lg:text-[1.05cqw]">Explore collection {arrow}</Link>
        </div>

        {/* Featured piece */}
        <Link href={s.href} className="mt-7 block px-5 uppercase tracking-[0.1em] lg:absolute lg:left-[76.2%] lg:top-[25.4%] lg:m-0 lg:p-0">
          <span className="block text-[16px] lg:text-[1.4cqw]" style={{ color: COPPER }}>{s.name}</span>
          {s.price !== null && <span className="mt-1 block text-[15px] lg:text-[1.35cqw]">{formatPKR(s.price)}</span>}
        </Link>
        <div className="flex gap-6 px-5 pt-3 lg:absolute lg:right-[1.9%] lg:top-[22.8%] lg:flex-col-reverse lg:gap-[2.6cqw] lg:p-0">
          <button type="button" className={`${nav} min-h-touch lg:min-h-0`} disabled={slides.length < 2} onClick={() => step(-1)}>Prev</button>
          <button type="button" className={`${nav} min-h-touch lg:min-h-0`} disabled={slides.length < 2} onClick={() => step(1)}>Next</button>
        </div>
        <div className="mx-3 mt-4 flex aspect-[360/417] lg:absolute lg:left-[76.1%] lg:top-[43.3%] lg:m-0 lg:aspect-auto lg:h-[52.3%] lg:w-[22.5%]">
          <div className="relative w-[18.3%]"><Image src={s.detail} alt="" fill quality={90} sizes="(min-width: 1024px) 12vw, 40vw" className="object-cover" /></div>
          <div className="relative flex-1"><Image src={s.model} alt={s.modelAlt} fill quality={90} sizes="(min-width: 1024px) 32vw, 100vw" className="object-cover" /></div>
        </div>
      </div>
    </section>
  );
}

const FEATURES: { icon: IconName; label: [string, string] }[] = [
  { icon: "hide", label: ["Premium", "Leather"] },
  { icon: "needle", label: ["Handcrafted", "Detail"] },
  { icon: "infinity", label: ["Built", "to Last"] },
];

/** Phone and tablet hero: headline over a warm wall, the piece on stone, details on a curved panel. */
function Phone({ s, i, count, onPick }: { s: HeroSlide; i: number; count: number; onPick: (n: number) => void }) {
  const rule = <span aria-hidden className="h-px w-[7.2cqw] bg-[#c9a27e]" />;
  return (
    <div className="bg-[#291b12] lg:hidden">
      <div className="relative mx-auto max-w-[600px] overflow-hidden [container-type:inline-size]">
      {/* The picture runs behind the header, the headline and the top of the panel. */}
      <div className="relative aspect-[899/1200] w-full">
        <Image src={s.phoneImage} alt={s.imageAlt} fill priority quality={90} sizes="(min-width: 1024px) 1px, 100vw" className="object-cover" />
        <div className="absolute inset-x-0 top-[19cqw] text-center">
          <p className="flex items-center justify-center gap-[3cqw] text-[max(11px,2.3cqw)] uppercase leading-none tracking-[0.3em]">{rule}{s.collection.replace("— ", "")}{rule}</p>
          <h1 className="mt-[2.6cqw] font-serif text-[11.9cqw] font-medium uppercase leading-[0.9] tracking-[0.005em]">{s.title[0]}<br />{s.title[1]}</h1>
          <p className="mt-[2.8cqw] text-[max(10px,2.35cqw)] uppercase leading-none tracking-[0.34em]">Handcrafted leather goods</p>
        </div>
      </div>

      <div className="relative z-10 -mt-[19.47%]">
        <svg aria-hidden viewBox="0 0 899 180" className="block w-full">
          <defs><linearGradient id="panel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#53392a" /><stop offset="1" stopColor="#3a2719" /></linearGradient></defs>
          <path d="M0 66C40 20 110 0 200 6C420 18 680 70 899 180H0Z" fill="url(#panel)" />
          <path d="M0 66C40 20 110 0 200 6C420 18 680 70 899 180" fill="none" stroke="#c9a27e" strokeOpacity=".55" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="-mt-px flow-root bg-[linear-gradient(180deg,#3a2719,#291b12)] px-7 pb-7">
          <div className="relative mx-auto -mt-[7cqw] max-w-[460px]">
            <span aria-hidden className="block h-0.5 w-10" style={{ background: COPPER }} />
            <Link href={s.href} className="mt-3 block">
              <span className="block text-[17px] uppercase tracking-[0.3em]">{s.name}</span>
              {s.price !== null && <span className="mt-1 block font-serif text-[27px] font-medium leading-tight">{formatPKR(s.price)}</span>}
            </Link>
            <p className="mt-2 text-[14px] leading-[1.55] opacity-85">Thoughtfully crafted leather essentials,<br /> designed for your everyday life.</p>
            <ul className="mt-3 grid grid-cols-3 divide-x divide-white/25 text-center text-[12px] leading-[1.35]">
              {FEATURES.map((f) => <li key={f.icon} className="px-1"><Icon name={f.icon} width={24} height={24} strokeWidth={1.1} className="mx-auto mb-1" />{f.label[0]}<br />{f.label[1]}</li>)}
            </ul>
            <Link href="/shop/all" className="mt-3 flex h-12 items-center justify-center gap-5 rounded-full text-[12px] font-semibold uppercase tracking-[0.2em] text-[#17120e]" style={{ background: CREAM }}>Explore collection <span aria-hidden className="text-[20px] font-normal">→</span></Link>
            {count > 1 && (
              <div className="mt-3 flex justify-center">
                {Array.from({ length: count }, (_, n) => (
                  <button key={n} type="button" aria-label={`Show piece ${n + 1}`} aria-current={n === i} onClick={() => onPick(n)} className="flex h-11 w-8 items-center justify-center"><span className="h-2 w-2 rounded-full" style={{ background: n === i ? COPPER : "rgba(237,229,216,.4)" }} /></button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
