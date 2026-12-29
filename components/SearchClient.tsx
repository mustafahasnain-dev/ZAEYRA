"use client";

import { useEffect, useState } from "react";
import { ProductGrid } from "./ProductCard";
import { Icon } from "./Icons";
import { useSearch } from "./useSearch";
import { EmptyState, ErrorState, SkeletonGrid } from "./States";

const KEY = "zaeyra:recent-searches";

/** Screen 11 — Search. */
export function SearchClient() {
  const [q, setQ] = useState("");
  const { results, status } = useSearch(q);
  const [recent, setRecent] = useState<string[]>([]);

  // A search started in the header or the phone sheet arrives as ?q=.
  useEffect(() => { setQ(new URLSearchParams(window.location.search).get("q") ?? ""); }, []);
  useEffect(() => { try { setRecent(JSON.parse(localStorage.getItem(KEY) ?? "[]")); } catch { /* none */ } }, []);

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
        <Icon name="search" className="pointer-events-none absolute left-[calc(var(--gutter)+14px)] top-4 text-taupe" width={20} height={20} />
        <input id="q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search bags, wallets, belts" autoComplete="off" enterKeyHint="search" className="field pl-11" />
      </form>

      <div className="pt-6" aria-live="polite">
        {q.trim().length < 2 && recent.length > 0 && (
          <section className="px-gutter" aria-labelledby="recent">
            <div className="flex items-center justify-between"><h2 id="recent" className="font-sans text-[15px] font-medium">Recent</h2><button type="button" onClick={clearRecent} className="min-h-touch text-[13px] text-taupe underline underline-offset-4">Clear</button></div>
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
