import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/lib/site";

/** Screen 1 — Welcome. Static splash, no data fetch. */
export default function Welcome() {
  return (
    <section className="on-dark relative flex min-h-dvh flex-col justify-between bg-chocolate text-ivory">
      <Image src={SITE.welcomeImage.src} alt={SITE.welcomeImage.alt} fill priority sizes="430px" className="object-cover" />
      <div className="absolute inset-0 bg-chocolate/65" aria-hidden />
      <p className="relative px-gutter pt-14 text-center font-serif text-[28px] tracking-[0.42em]">ZAEYRA</p>
      <div className="relative px-gutter pb-12 md:max-w-2xl md:pb-20">
        <h1 className="max-w-[12ch] text-[52px] leading-[0.98] md:text-[96px]">Leather, made to be kept.</h1>
        <p className="mt-4 max-w-[30ch] text-[15px] text-ivory">Quietly considered bags, wallets and belts in vegetable-tanned European leather.</p>
        <Link href="/home" className="btn mt-9 bg-ivory text-ink">Enter the shop</Link>
        <p className="mt-5 text-center text-[13px] text-ivory">
          Already a member? <Link href="/account" className="inline-flex min-h-touch items-center underline underline-offset-4">Sign in</Link>
        </p>
      </div>
    </section>
  );
}
