"use client";

import { useState } from "react";

/** TODO(newsletter): connect an email provider in `submit`. Until then it tells the visitor plainly that nothing was saved. */
export function Newsletter() {
  const [message, setMessage] = useState<{ error: boolean; text: string } | null>(null);
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setMessage({ error: true, text: "Enter a valid email address." });
    setMessage({ error: false, text: "Sign-up isn’t open yet, so we haven’t saved your address. Please check back soon." });
  }
  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="newsletter-email" className="mb-2 block text-[12px] uppercase tracking-[0.16em] text-z-muted">Email address</label>
      <div className="flex flex-col gap-2.5 sm:flex-row sm:gap-3">
        <input id="newsletter-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!message?.error} aria-describedby="newsletter-note" className="h-[52px] w-full min-w-0 flex-none rounded-none border border-z-ink bg-z-bg px-4 text-[16px] placeholder:text-z-muted sm:w-auto sm:flex-1 lg:h-14" />
        <button type="submit" className="z-btn h-[52px] bg-z-dark px-9 text-z-bg lg:h-14">Subscribe</button>
      </div>
      <p id="newsletter-note" role="status" className={`mt-2 text-[14px] ${message?.error ? "text-error" : "text-z-ink"}`}>{message?.text}</p>
    </form>
  );
}
