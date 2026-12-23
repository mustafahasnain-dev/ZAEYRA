"use client";

import Link from "next/link";
import { getImageProps } from "next/image";

/** Must match the gallery's `sizes`, so the browser fetches the very file the product page will show. */
export const GALLERY_SIZES = "(min-width: 768px) 50vw, 100vw";
const started = new Set<string>();

export function preloadPhoto(src: string) {
  if (started.has(src)) return;
  started.add(src);
  const { props } = getImageProps({ src, alt: "", fill: true, sizes: GALLERY_SIZES });
  const img = new window.Image();
  img.sizes = GALLERY_SIZES;
  img.srcset = props.srcSet ?? "";
  img.src = props.src;
}

/** A product link that starts loading the product's photos as soon as it is touched or hovered. */
export function PreloadLink({ photos, ...props }: React.ComponentProps<typeof Link> & { photos: (string | undefined)[] }) {
  const start = () => photos.forEach((src) => src && preloadPhoto(src));
  return <Link {...props} onPointerEnter={start} onPointerDown={start} />;
}
