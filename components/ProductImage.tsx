import Image from "next/image";
import type { WooImage } from "@/lib/woo/types";
import { PhotoPreview } from "./PhotoPreview";

export function ImagePlaceholder({ label = "Photograph coming soon", className = "" }: { label?: string; className?: string }) {
  return (
    <div role="img" aria-label={label} className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-stone text-taupe ${className}`}>
      <span className="font-serif text-4xl text-z-accentd" aria-hidden>Z</span>
      <span className="text-[11px] uppercase tracking-[0.14em]">{label}</span>
    </div>
  );
}

/** Square-ish product image on the Stone background, or a placeholder when no photo exists. */
export function ProductImage({ image, name, sizes = "50vw", priority = false, className = "" }: {
  image: WooImage | null; name: string; sizes?: string; priority?: boolean; className?: string;
}) {
  return (
    <div className={`relative h-full w-full overflow-hidden bg-stone ${className}`}>
      {image ? (
        <>
        <PhotoPreview src={image.src} />
        <Image src={image.src} alt={image.alt || `${name}, leather by ZAEYRA`} fill sizes={sizes} priority={priority} className="object-cover" />
        </>
      ) : (
        <ImagePlaceholder />
      )}
    </div>
  );
}
