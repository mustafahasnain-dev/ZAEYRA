"use client";

import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/woo/types";
import { ProductGrid } from "./ProductCard";
import { Icon } from "./Icons";
import { EmptyState, ErrorState, SkeletonGrid } from "./States";

const KEY = "zaeyra:recent-searches";

/** Screen 11 — Search. */
export function SearchClient() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Product[] | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [recent, setRecent] = useState<string[]>([]);
  const seq = useRef(0);

  useEffect(() => { try { setRecent(JSON.parse(localStorage.getItem(KEY) ?? "[]")); } catch { /* none */ } }, []);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) { setResults(null); setStatus("idle"); return; }
    const id = ++seq.current;
    setStatus("loading");
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`);
        if (!res.ok) throw new Error();
        const data = (await res.json()) as Product[];
        if (id === seq.current) { setResults(data); setStatus("idle"); }
      } catch { if (id === seq.current) setStatus("error"); }
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  function remember(term: string) {
    const next = [term, ...recent.filter((r) => r !== term)].slice(0, 6);
    setRecent(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
  }
  function clearRecent() { setRecent([]); try { localStorage.removeItem(KEY); } catch { /* ignore */ } }

  return (
    <>
      <form role="search" onSubmit={(e) => { e.preventDefault(); if (q.trim().length > 1) remember(q.trim()); }} className="relative px-gutter md:max-w-2xl">
        <label htmlFor="q" className="sr-only">Search the collection</label>
        <Icon name="search" className="pointer-events-none absolute left-[calc(var(--gutter)+12px)] top-[11px] text-taupe" width={20} height={20} />
        <input id="q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search bags, wallets, belts" autoComplete="off" enterKeyHint="search" className="field pl-11" />
      </form>

      <div className="pt-6" aria-live="polite">
        {q.trim().length < 2 && recent.length > 0 && (
          <section className="px-gutter" aria-labelledby="recent">
            <div className="flex items-center justify-between"><h2 id="recent" className="text-[24px]">Recent</h2><button type="button" onClick={clearRecent} className="min-h-touch text-[13px] text-taupe underline underline-offset-4">Clear</button></div>
            <ul className="mt-1">{recent.map((r) => <li key={r} className="border-b border-hairline"><button type="button" onClick={() => setQ(r)} className="flex min-h-touch w-full items-center text-left">{r}</button></li>)}</ul>
          </section>
        )}
        {q.trim().length < 2 && recent.length === 0 && <p className="px-gutter text-taupe">Start typing to search the collection.</p>}
        {status === "loading" && <SkeletonGrid count={2} />}
        {status === "error" && <ErrorState message="Search is unavailable right now." onRetry={() => setQ(q + " ")} />}
        {status === "idle" && results && (results.length ? (<><p className="px-gutter pb-4 text-[13px] text-taupe">{results.length} {results.length === 1 ? "result" : "results"}</p><ProductGrid products={results} /></>) : <EmptyState title="No results" body={`Nothing matched “${q.trim()}”. Try a simpler word such as wallet or belt.`} />)}
      </div>
    </>
  );
}
