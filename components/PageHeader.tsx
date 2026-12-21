import Link from "next/link";
import { Icon } from "./Icons";
import { BagButton } from "./BagButton";

/** Inner-page top bar: back link, optional centred title, bag. */
export function PageHeader({ title, back = "/home", showBag = true }: { title?: string; back?: string; showBag?: boolean }) {
  return (
    <header className="sticky top-0 z-30 grid md:hidden grid-cols-[44px_1fr_44px] items-center bg-ivory/95 px-2 backdrop-blur">
      <Link href={back} aria-label="Go back" className="flex min-h-touch min-w-touch items-center justify-center"><Icon name="back" /></Link>
      <p className="truncate text-center font-serif text-xl">{title}</p>
      {showBag ? <BagButton /> : <span />}
    </header>
  );
}
