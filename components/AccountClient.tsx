"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "./Icons";
import { SESSION_KEY, type Session } from "@/lib/auth";

const MENU = [
  { href: "/saved", label: "Saved pieces" },
  { href: "/bag", label: "Bag" },
  { href: "/shop", label: "Shop" },
];

/** Screen 10 — Account: signed-out and signed-in views. Sign-in is a local placeholder (see lib/auth.ts). */
export function AccountClient() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [error, setError] = useState("");

  useEffect(() => {
    try { const raw = localStorage.getItem(SESSION_KEY); setSession(raw ? (JSON.parse(raw) as Session) : null); } catch { setSession(null); }
  }, []);

  function signIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "").trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) { setError("Enter a valid email address."); return; }
    if (String(f.get("password") ?? "").length < 1) { setError("Enter your password."); return; }
    const s: Session = { name: email.split("@")[0], email };
    try { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch { /* session lives in memory only */ }
    setError(""); setSession(s);
  }
  function signOut() { try { localStorage.removeItem(SESSION_KEY); } catch { /* ignore */ } setSession(null); }

  if (session === undefined) return <div className="mx-gutter h-40 animate-pulse bg-stone" aria-busy="true" />;

  if (!session) {
    return (
      <form onSubmit={signIn} noValidate className="px-gutter">
        <p className="text-taupe">Sign in to follow orders and keep your details for next time.</p>
        <label htmlFor="a-email" className="mt-6 block text-[13px] text-taupe">Email</label>
        <input id="a-email" name="email" type="email" autoComplete="email" className="field mt-1" aria-invalid={!!error} aria-describedby={error ? "a-err" : undefined} />
        <label htmlFor="a-pass" className="mt-4 block text-[13px] text-taupe">Password</label>
        <input id="a-pass" name="password" type="password" autoComplete="current-password" className="field mt-1" />
        {error && <p id="a-err" role="alert" className="mt-2 text-[13px] text-error">{error}</p>}
        <button type="submit" className="btn-primary mt-6">Sign in</button>
        <p className="mt-4 text-[12px] text-taupe">Placeholder sign-in: no account is created or verified yet.</p>
        <p className="mt-8 text-center text-[13px] text-taupe">New to ZAEYRA? Account creation opens soon. You can <Link href="/shop" className="underline underline-offset-4">shop as a guest</Link>.</p>
      </form>
    );
  }

  return (
    <div className="px-gutter">
      <p className="text-[12px] uppercase tracking-[0.16em] text-taupe">Signed in</p>
      <p className="mt-1 font-serif text-[30px] capitalize">{session.name}</p>
      <p className="text-taupe">{session.email}</p>
      <section aria-labelledby="orders" className="mt-8">
        <h2 id="orders" className="text-[26px]">Orders</h2>
        <p className="mt-2 border border-dashed border-hairline p-4 text-[14px] text-taupe">Your order history will appear here once accounts are connected.</p>
      </section>
      <nav aria-label="Account" className="mt-8 border-t border-hairline">
        <ul>{MENU.map((m) => <li key={m.href} className="border-b border-hairline"><Link href={m.href} className="flex min-h-[56px] items-center justify-between">{m.label}<Icon name="chevron" className="-rotate-90 text-taupe" /></Link></li>)}</ul>
      </nav>
      <button type="button" onClick={signOut} className="btn-outline mt-8">Sign out</button>
    </div>
  );
}
