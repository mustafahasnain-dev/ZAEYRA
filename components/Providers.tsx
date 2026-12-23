"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Cart } from "@/lib/woo/types";

/* ---------------- Cart ---------------- */
interface CartCtx {
  cart: Cart | null;
  loading: boolean;
  error: string | null;
  busy: boolean;
  bagOpen: boolean;
  setBagOpen: (open: boolean) => void;
  refresh: () => Promise<void>;
  /** Use a cart the server has just returned (checkout). */
  applyCart: (cart: Cart) => void;
  add: (id: number, quantity?: number) => Promise<boolean>;
  setQuantity: (key: string, quantity: number) => Promise<void>;
  remove: (key: string) => Promise<void>;
}
const CartContext = createContext<CartCtx | null>(null);
export const useCart = () => { const c = useContext(CartContext); if (!c) throw new Error("CartProvider missing"); return c; };

async function cartRequest(init?: RequestInit): Promise<Cart> {
  const res = await fetch("/api/cart", { cache: "no-store", ...init });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error ?? "Cart request failed");
  return data as Cart;
}

/* ---------------- Wishlist ---------------- */
export interface SavedItem { id: number; slug: string; name: string; price: number; priceMax: number; type: "simple" | "variable"; image: { src: string; alt: string } | null; }
interface WishCtx { items: SavedItem[]; ready: boolean; persistent: boolean; has: (id: number) => boolean; toggle: (item: SavedItem) => void; remove: (id: number) => void; }
const WishContext = createContext<WishCtx | null>(null);
export const useWishlist = () => { const c = useContext(WishContext); if (!c) throw new Error("WishlistProvider missing"); return c; };
const WISH_KEY = "zaeyra:saved:v1";

export function Providers({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async (fn: () => Promise<Cart>) => {
    setBusy(true);
    try { setCart(await fn()); setError(null); return true; }
    catch (e) { setError(e instanceof Error ? e.message : "Cart error"); return false; }
    finally { setBusy(false); setLoading(false); }
  }, []);

  const refresh = useCallback(async () => { await run(() => cartRequest()); }, [run]);
  useEffect(() => { void refresh(); }, [refresh]);

  const post = (body: object) => () => cartRequest({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const cartValue: CartCtx = useMemo(() => ({
    cart, loading, error, busy, refresh, applyCart: setCart, bagOpen, setBagOpen,
    add: (id, quantity = 1) => run(post({ action: "add", id, quantity })),
    setQuantity: async (key, quantity) => { await run(post({ action: "update", key, quantity })); },
    remove: async (key) => { await run(post({ action: "remove", key })); },
  }), [cart, loading, error, busy, refresh, run, bagOpen]);

  /* Wishlist: localStorage with an in-memory fallback when storage is blocked (private mode, quota). */
  const [items, setItems] = useState<SavedItem[]>([]);
  const [ready, setReady] = useState(false);
  const [persistent, setPersistent] = useState(true);
  const memory = useRef<SavedItem[]>([]);

  useEffect(() => {
    try { const raw = window.localStorage.getItem(WISH_KEY); if (raw) { memory.current = JSON.parse(raw) as SavedItem[]; setItems(memory.current); } }
    catch { setPersistent(false); }
    setReady(true);
  }, []);

  const commit = useCallback((next: SavedItem[]) => {
    memory.current = next;
    setItems(next);
    try { window.localStorage.setItem(WISH_KEY, JSON.stringify(next)); setPersistent(true); }
    catch { setPersistent(false); }
  }, []);

  const wishValue: WishCtx = useMemo(() => ({
    items, ready, persistent,
    has: (id) => items.some((i) => i.id === id),
    toggle: (item) => commit(memory.current.some((i) => i.id === item.id) ? memory.current.filter((i) => i.id !== item.id) : [item, ...memory.current]),
    remove: (id) => commit(memory.current.filter((i) => i.id !== id)),
  }), [items, ready, persistent, commit]);

  return (
    <CartContext.Provider value={cartValue}>
      <WishContext.Provider value={wishValue}>{children}</WishContext.Provider>
    </CartContext.Provider>
  );
}
