import Link from "next/link";
import { Icon } from "./Icons";

/** Phone-only back row for inner pages. The site header above it carries the wordmark, menu and bag. */
export function PageHeader({ title, back = "/" }: { title?: string; back?: string }) {
  return (
    <div className="grid grid-cols-[44px_1fr_44px] items-center px-2 md:hidden">
      <Link href={back} aria-label="Go back" className="flex min-h-touch min-w-touch items-center justify-center"><Icon name="back" /></Link>
      <p className="truncate text-center font-serif text-xl">{title}</p>
    </div>
  );
}
