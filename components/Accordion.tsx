import { Icon } from "./Icons";

export function Accordion({ items }: { items: { title: string; body: React.ReactNode }[] }) {
  return (
    <div className="border-t border-hairline">
      {items.map((i) => (
        <details key={i.title} className="group border-b border-hairline">
          <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between [&::-webkit-details-marker]:hidden">
            <span className="font-serif text-[22px]">{i.title}</span>
            <Icon name="chevron" className="transition-transform group-open:rotate-180" />
          </summary>
          <div className="pb-5 text-[14px] leading-relaxed text-taupe">{i.body}</div>
        </details>
      ))}
    </div>
  );
}
