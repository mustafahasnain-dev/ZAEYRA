import type { Metadata } from "next";
import { CONTACT, HOME, telLink, waLink } from "@/lib/home-content";
import { SITE } from "@/lib/site";
import { formatPKR } from "@/lib/format";

export const metadata: Metadata = { title: "Our story and help" };

export default function HelpPage() {
  const items = [
    { id: "craft", title: "Our story", body: `Every ZAEYRA piece begins with a single hide, chosen for its grain.${HOME.story ? ` ${HOME.story}` : ""}` },
    { id: "care", title: "Care and repairs", body: "Complimentary repairs. Wipe with a soft dry cloth and keep away from prolonged water." },
    { id: "delivery", title: "Delivery", body: `${formatPKR(SITE.deliveryFee)} across Pakistan, free over ${formatPKR(SITE.freeDeliveryOver)}. Cash on delivery available.` },
    { id: "returns", title: "Returns and exchanges", body: "Exchange within 14 days, unused and in the original packaging." },
    { id: "contact", title: "Contact", body: CONTACT.line ? `${CONTACT.line}. A real person, not a chatbot.` : "A real person, not a chatbot." },
  ];
  return (
    <div className="mx-auto max-w-[760px] px-4 pb-10 pt-2">
      <h1 className="mb-6 font-script text-[42px] leading-tight text-z-accent">How can we help?</h1>
      {items.map((i) => (
        <section key={i.id} id={i.id} className="mb-2.5 rounded-[20px] bg-z-alt p-6">
          <h2 className="font-sans text-[16px] font-semibold text-z-accent">{i.title}</h2>
          <p className="mt-2 text-[14px] leading-[1.6]">{i.body}</p>
          {i.id === "contact" && <p className="mt-4 flex gap-2.5"><a href={telLink()} className="pill h-10 px-5 text-[13px]">Call</a><a href={waLink()} className="pill h-10 px-5 text-[13px]">WhatsApp</a></p>}
        </section>
      ))}
    </div>
  );
}
