import Link from "next/link";

export function EmptyState({ title, body, href, cta }: { title: string; body: string; href?: string; cta?: string }) {
  return (
    <div className="px-gutter py-16 text-center">
      <h2 className="text-3xl">{title}</h2>
      <p className="mx-auto mt-3 max-w-[28ch] text-taupe">{body}</p>
      {href && cta && <Link href={href} className="btn-ink mt-8 max-w-[240px]">{cta}</Link>}
    </div>
  );
}

export function ErrorState({ message = "We couldn’t load this just now.", onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="px-gutter py-16 text-center">
      <h2 className="text-3xl">Something went wrong</h2>
      <p className="mx-auto mt-3 max-w-[30ch] text-error">{message}</p>
      <p className="mt-1 text-taupe">Please try again in a moment.</p>
      {onRetry && <button onClick={onRetry} className="btn-outline mx-auto mt-8 max-w-[240px]">Try again</button>}
    </div>
  );
}

export function SkeletonGrid({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-2.5 gap-y-6 px-gutter md:grid-cols-3 lg:grid-cols-4" aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i}>
          <div className="aspect-[3/4] animate-pulse rounded-[20px] bg-stone" />
          <div className="mt-3 h-3 w-3/4 animate-pulse bg-stone" />
          <div className="mt-2 h-3 w-1/3 animate-pulse bg-stone" />
        </div>
      ))}
    </div>
  );
}
