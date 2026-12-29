import Image from "next/image";
import Link from "next/link";
import type { Photo } from "@/lib/home-content";
import { Reveal } from "../Motion";

export const PANEL = "rounded-[28px] bg-z-alt px-4 pb-4 pt-4 lg:px-7 lg:pb-8 lg:pt-5";

export function SectionHead({ id, title, href, cta = "Discover more" }: { id: string; title: string; href?: string; cta?: string }) {
  return (
    <Reveal className="mb-4 flex min-h-[33px] items-center justify-between gap-4 lg:mb-6">
      <h2 id={id} className="font-sans text-[15px] font-semibold tracking-[-0.05em] text-z-accent lg:text-[16px]">{title}</h2>
      {href && <Link href={href} className="pill relative h-[33px] px-[13px] text-[13px] after:absolute after:-inset-1.5">{cta}</Link>}
    </Reveal>
  );
}

export interface Card { href: string; title: string; photo: Photo | null; /** Studio shots get a leather-brown ground so the white title reads. */ toned?: boolean }

/** Rounded panel of four picture cards with script titles. */
export function CardPanel({ id, title, href, cards, className = "", as = "h2" }: { id: string; title: string; href?: string; cards: Card[]; className?: string; as?: "h1" | "h2" }) {
  return (
    <section aria-labelledby={id} className={`${PANEL} ${className}`}>
      {as === "h1" ? <h1 id={id} className="mb-5 font-sans text-[18px] font-semibold tracking-[-0.05em] text-z-accent">{title}</h1> : <SectionHead id={id} title={title} href={href} />}
      <ul className="grid grid-cols-2 gap-1.5 lg:grid-cols-4 lg:gap-2.5">
        {cards.map((c, i) => (
          <Reveal as="li" key={c.title} order={i}>
            <Link href={c.href} className={`group relative block aspect-[3/4] overflow-hidden rounded-[16px] ${c.toned ? "bg-gradient-to-b from-[#b08e6c] to-[#6b4a32]" : "bg-z-ta1"}`}>
              {c.photo && <Image src={c.photo.src} alt={c.photo.alt} fill sizes="(min-width: 1024px) 25vw, 50vw" className={`object-cover ${c.toned ? "mix-blend-multiply" : ""}`} />}
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/50 to-transparent px-2.5 pb-4 pt-14 text-center text-white lg:pb-6"><span className="nudge block font-script text-[23px] leading-[1.1] lg:text-[30px]">{c.title}</span></span>
            </Link>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
