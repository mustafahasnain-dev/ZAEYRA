/** A tiny, blurred copy of the photo (about 1 KB) shown underneath until the full one arrives. */
export function PhotoPreview({ src }: { src: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img aria-hidden alt="" loading="lazy" src={`/_next/image?url=${encodeURIComponent(src)}&w=32&q=75`} className="absolute inset-0 h-full w-full scale-110 object-cover blur-xl" />;
}
