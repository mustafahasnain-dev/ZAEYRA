# ZAEYRA storefront

Mobile-first storefront for ZAEYRA (premium leather goods). Next.js 15 (App Router), TypeScript, Tailwind CSS 3. Product data comes from WordPress + WooCommerce.

Designed for a 390 x 844 px phone first. On md (768 px) and up it becomes a responsive desktop layout: top navigation bar instead of the tab bar, 3 to 4 column grids, two-column product page and bag, side-panel filters.

## Setup

```powershell
npm install
copy .env.example .env.local   # then fill in the keys
npm run dev                    # http://localhost:3000
```

Other commands: `npm run build`, `npm start`, `npm run typecheck`.

### Environment variables (server only, never `NEXT_PUBLIC_`)

| Variable | Purpose |
| --- | --- |
| `WP_URL` | WordPress base URL. Also feeds `images.remotePatterns` and the WooCommerce checkout hand-off URL. |
| `WC_CONSUMER_KEY` | wc/v3 key. Optional: used only for "Carries well with" (upsell/cross-sell ids). Falls back to other categories if absent. |
| `WC_CONSUMER_SECRET` | wc/v3 secret. Same. |

`.env*` is git-ignored (only `.env.example` is committed).

## How data flows

```
Server Components -> lib/woo (server-only) -> WooCommerce
  (cached, revalidate 5 min)         wc/store/v1  products, categories, cart
                                     wc/v3        related/upsell ids (keys)
                                     wp/v2        editorial pages
Client components -> /api/cart, /api/search -> lib/woo
```

- `lib/woo/client.ts` is `server-only`: keys can't reach the browser bundle.
- **Cart**: `lib/woo/cart.ts` stores the Store API `Cart-Token` in the httpOnly cookie `zaeyra_cart_token`. Store API writes need a `Nonce`, so every write first does a `GET /cart` with the token to obtain one.
- Variations come from `products?type=variation&parent=ID`; attributes and options are read from the API, nothing is hard-coded. "Any size" placeholder variations are ignored.
- Prices: Store API minor units divided by 10^minor_unit, always shown as `PKR 38,500`.

## Structure

```
app/            page routes + /api/cart, /api/search
components/     shared UI (TabBar, ProductCard, Gallery, ProductView, FilterSheet, )
lib/woo/        typed WooCommerce module (types, client, products, pages, cart)
lib/checkout.ts typed checkout contracts + PaymentStep placeholder
lib/auth.ts     typed account placeholder
lib/site.ts     nav, static imagery, swatch colours
```

## Screens

| # | Route | Notes |
| --- | --- | --- |
| 1 | (removed) | Welcome splash removed: `/` is the storefront home |
| 2 | `/` (`/home` redirects) | Hero, category tiles, New this season, The atelier (wp/v2 page `atelier`, fallback copy), trust strip |
| 3 | `/shop` | 8 categories with counts |
| 4 | `/shop/[slug]` | Chips (All + colours in that category), sort/filter button; `/shop/all` lists everything |
| 5 | `/product/[slug]` | Swipeable gallery 1/n, swatches, sizes (out of stock = disabled), quantity, accordions, "Carries well with", sticky bar |
| 6 | `/bag` | Store API cart |
| 7 | `/checkout` | Collects details, then hands off to `WP_URL/checkout/` |
| 8 | `/order-confirmed` | Summary from the snapshot saved at hand-off |
| 9 | `/saved` | Wishlist in localStorage, in-memory fallback with a visible notice |
| 10 | `/account` | Signed-out/in views; **placeholder** sign-in (`lib/auth.ts`) |
| 11 | `/search` | Debounced search, recent searches (localStorage) |
| 12 | Filter sheet | `components/FilterSheet.tsx`, opened from the category page |

## Known gaps and decisions

- **Checkout hand-off does not carry the cart.** WooCommerce's checkout uses its own session, and the Store API cart token isn't a login. Until a small WordPress-side bridge exists (e.g. a plugin that restores the cart from the token), the WooCommerce checkout will show an empty cart. This is the main thing to finish before launch. The custom payment step is the typed `PaymentStep` in `lib/checkout.ts`.
- **Order confirmation** can't receive a WooCommerce redirect yet; it shows the local snapshot. Pass `?order=<number>` once the thank-you redirect is configured.
- **Arden Top-Handle variations have a price of 0 in the API** (and the stray size-less Sable Belt variations too). The UI shows "Price on request" and disables the add button for them. Set the variation prices in WooCommerce.
- Store currency is USD in WooCommerce; the app shows the amounts as PKR. Set the store currency to PKR so the two agree.
- No lifestyle photography exists yet: Welcome and Home heroes use product images (`lib/site.ts`). Swap in real photos there.
- Product and variation photos have no alt text in WordPress; the app generates descriptive alt text. Add real alt text in the media library.
- Sub-filters on category pages are the colours present in that category (the catalogue has no subcategories).

## 390 px viewport checklist

All screens were checked in the browser pane at 390 x 844. Order confirmed was checked in its empty state only.

- [x] 1 Welcome (visual check done)
- [x] 2 Home (visual check done)
- [x] 3 Shop (visual check done)
- [x] 4 Category (visual check done)
- [x] 5 Product (visual check done), variant select + add to bag works
- [x] 6 Bag (visual check done), add/line items/totals from live Store API cart
- [x] 7 Checkout (visual check done)
- [x] 8 Order confirmed (empty state only; populated state needs a real hand-off)
- [x] 9 Saved (visual check done)
- [x] 10 Account (visual check done)
- [x] 11 Search (visual check done)
- [x] 12 Filter sheet (visual check done)

