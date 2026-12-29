"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Cart, CartLine, Product } from "@/lib/woo/types";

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
  /** With a preview the piece appears in the bag at once, before the server replies. */
  add: (id: number, quantity?: number, preview?: LinePreview) => Promise<boolean>;
  setQuantity: (key: string, quantity: number) => Promise<void>;
  remove: (key: string) => Promise<void>;
}
export type LinePreview = Pick<CartLine, "name" | "slug" | "unitPrice" | "image" | "meta">;
/** A line shown before the server has confirmed it has no real key yet. */
export const isPending = (l: CartLine) => l.key.startsWith("pending:");

function withItems(cart: Cart, items: CartLine[]): Cart {
  const count = items.reduce((n, l) => n + l.quantity, 0);
  const subtotal = items.reduce((n, l) => n + l.lineTotal, 0);
  return { ...cart, items, count, subtotal, total: subtotal + cart.delivery };
}
const setLine = (l: CartLine, quantity: number): CartLine => ({ ...l, quantity, lineTotal: l.unitPrice * quantity });

const CartContext = createContext<CartCtx | null>(null);
export const useCart = () => { const c = useContext(CartContext); if (!c) throw new Error("CartProvider missing"); return c; };

async function cartRequest(init?: RequestInit): Promise<Cart> {
  const res = await fetch("/api/cart", { cache: "no-store", ...init });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error ?? "Cart request failed");
  return data as Cart;
}

/* ---------------- Panels ---------------- */
export type Panel = "menu" | "saved" | "search" | "reels" | null;
interface UiCtx { panel: Panel; setPanel: (p: Panel) => void; quick: Product | null; setQuick: (p: Product | null) => void }
const UiContext = createContext<UiCtx | null>(null);
/** Which side panel is open, and which piece the quick-add panel is showing. */
export const useUi = () => { const c = useContext(UiContext); if (!c) throw new Error("UiProvider missing"); return c; };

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

  /* Bag changes show immediately, then are sent to the server one at a time, in order. */
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const pending = useRef(0);

  const send = useCallback((request: () => Promise<Cart>, optimistic?: (c: Cart) => Cart) => {
    pending.current++;
    setBusy(true);
    if (optimistic) setCart((c) => (c ? optimistic(c) : c));
    const done = queue.current.then(async () => {
      try {
        const next = await request();
        // An older reply must not undo newer changes that are still on their way.
        if (pending.current === 1) setCart(next);
        return true;
      } catch (e) {
        setError(e instanceof Error ? e.message : "Cart error");
        if (pending.current === 1) await cartRequest().then(setCart).catch(() => {});
        return false;
      } finally {
        pending.current--;
        if (pending.current === 0) { setBusy(false); setLoading(false); }
      }
    });
    queue.current = done;
    return done;
  }, []);

  const refresh = useCallback(async () => { setError(null); await send(() => cartRequest()); }, [send]);
  useEffect(() => { void refresh(); }, [refresh]);

  const change = useCallback((body: object, optimistic?: (c: Cart) => Cart) => {
    setError(null);
    return send(() => cartRequest({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }), optimistic);
  }, [send]);

  const cartValue: CartCtx = useMemo(() => ({
    cart, loading, error, busy, refresh, applyCart: setCart, bagOpen, setBagOpen,
    add: (id, quantity = 1, preview) => change({ action: "add", id, quantity }, preview && ((c) => withItems(c,
      c.items.some((l) => l.id === id)
        ? c.items.map((l) => (l.id === id ? setLine(l, l.quantity + quantity) : l))
        : [...c.items, { ...preview, id, key: `pending:${id}`, quantity, lineTotal: preview.unitPrice * quantity }]))),
    setQuantity: async (key, quantity) => { await change({ action: "update", key, quantity }, (c) => withItems(c, c.items.map((l) => (l.key === key ? setLine(l, quantity) : l)))); },
    remove: async (key) => { await change({ action: "remove", key }, (c) => withItems(c, c.items.filter((l) => l.key !== key))); },
  }), [cart, loading, error, busy, refresh, change, bagOpen]);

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

  const [panel, setPanel] = useState<Panel>(null);
  const [quick, setQuick] = useState<Product | null>(null);
  const uiValue = useMemo(() => ({ panel, setPanel, quick, setQuick }), [panel, quick]);

  return (
    <CartContext.Provider value={cartValue}>
      <WishContext.Provider value={wishValue}><UiContext.Provider value={uiValue}>{children}</UiContext.Provider></WishContext.Provider>
    </CartContext.Provider>
  );
}
