"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Moment } from "@/lib/home-content";
import { Reveal, SlidingTabs } from "../Motion";

/** Dark panel: sliding tabs on the left change the words, and cross-fade the picture on the right. */
export function Moments({ moments }: { moments: Moment[] }) {
  const [i, setI] = useState(0);
  const m = moments[i];
  return (
    <Reveal as="section" aria-labelledby="moments" className="rounded-[28px] bg-z-dark p-4 text-white lg:py-5 lg:pl-0 lg:pr-7">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_70%] lg:gap-0">
        <div className="contents lg:flex lg:flex-col lg:justify-center lg:gap-5 lg:pl-[45px] lg:pr-6">
          <div className="space-y-4 lg:space-y-5"><h2 id="moments" className="font-sans text-[15px] font-semibold tracking-[-0.04em] lg:text-[16px]">Shop by moment</h2><SlidingTabs label="Moments" tabs={moments.map((x) => x.tab)} value={i} onChange={setI} /></div>
          <div key={m.tab} aria-live="polite" className="order-3 pb-2 lg:order-none lg:pb-0">
            <h3 className="font-script text-[34px] leading-[1.1] lg:text-[clamp(34px,2.3vw,44px)]">{m.title}</h3>
            <p className="mt-4 max-w-[460px] text-[13px] leading-[1.55] tracking-[0.03em] lg:mt-7">{m.text}</p>
            <Link href={m.href} className="glass nudge mt-6 inline-flex h-10 items-center rounded-full px-[18px] text-[13px] font-semibold lg:mt-7">Shop now</Link>
          </div>
        </div>
        <div className="relative aspect-[290/270] overflow-hidden rounded-[24px] border border-white/40 lg:aspect-auto lg:h-[640px]">
          {moments.map((x, n) => <Image key={x.tab} src={x.photo.src} alt={n === i ? x.photo.alt : ""} fill sizes="(min-width: 1024px) 70vw, 100vw" className={`object-cover transition-opacity duration-1000 ease-in-out ${n === i ? "opacity-100" : "opacity-0"}`} style={{ objectPosition: x.position }} />)}
        </div>
      </div>
    </Reveal>
  );
}
