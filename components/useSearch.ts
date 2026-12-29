"use client";

import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/woo/types";

/** Searches as you type, shortly after the last key press. `results` is null until there is something to show. */
export function useSearch(q: string) {
  const [results, setResults] = useState<Product[] | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const seq = useRef(0);
  useEffect(() => {
    const term = q.trim();
    const id = ++seq.current;
    if (term.length < 2) { setResults(null); setStatus("idle"); return; }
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
  return { results, status };
}
