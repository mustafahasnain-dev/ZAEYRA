import { Icon, type IconName } from "./Icons";
import { formatPKR } from "@/lib/format";
import { SITE } from "@/lib/site";

const ITEMS: { icon: IconName; title: string; body: string }[] = [
  { icon: "cash", title: "Cash on delivery", body: "Pay when it arrives" },
  { icon: "truck", title: "Free delivery", body: `On orders over ${formatPKR(SITE.freeDeliveryOver)}` },
  { icon: "return", title: "14-day exchange", body: "Unused, in original box" },
];

export function TrustStrip() {
  return (
    <ul className="grid grid-cols-3 gap-2 border-y border-hairline px-gutter py-6">
      {ITEMS.map((i) => (
        <li key={i.title} className="text-center">
          <Icon name={i.icon} className="mx-auto text-leather" />
          <p className="mt-2 text-[12px] font-medium leading-tight">{i.title}</p>
          <p className="mt-1 text-[11px] leading-tight text-taupe">{i.body}</p>
        </li>
      ))}
    </ul>
  );
}
