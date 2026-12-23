import Image from "next/image";
import type { Photo } from "@/lib/home-content";

/** Numbered section rule: "01 - - - - Label". */
export function SectionRule({ n, label, dark = false, className = "" }: { n: number; label?: string; dark?: boolean; className?: string }) {
  return (
    <div className={`flex items-center gap-3 text-[12px] uppercase tracking-[0.24em] lg:gap-4 lg:tracking-[0.26em] ${dark ? "text-z-accentd" : "text-z-accent"} ${className}`}>
      <span aria-hidden>{String(n).padStart(2, "0")}</span>
      <span aria-hidden className="flex-1 border-t border-dashed border-current opacity-60" />
      {label && <span>{label}</span>}
    </div>
  );
}

/** Picture slot. Product packshots are toned onto a leather-brown ground so they sit with the dark sections. */
export function Slot({ photo, toned = false, sizes, priority = false, className = "", imgClass = "" }: { photo: Photo | null; toned?: boolean; sizes: string; priority?: boolean; className?: string; imgClass?: string }) {
  return (
    <div className={`absolute inset-0 ${toned ? "bg-gradient-to-b from-[#b08e6c] to-[#6b4a32]" : "bg-z-ta1"} ${className}`}>
      {photo && <Image src={photo.src} alt={photo.alt} fill sizes={sizes} priority={priority} className={`object-cover ${toned ? "mix-blend-multiply" : ""} ${imgClass}`} />}
    </div>
  );
}

export function Stars({ value, className = "" }: { value: number; className?: string }) {
  const full = Math.round(value);
  return <span role="img" aria-label={`Rated ${value} out of 5`} className={`tracking-[2px] text-z-accent ${className}`}>{"★".repeat(full)}<span className="opacity-30">{"★".repeat(5 - full)}</span></span>;
}
