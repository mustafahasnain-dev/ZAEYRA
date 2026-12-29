# ZAEYRA storefront

Mobile-first storefront for ZAEYRA (premium leather goods). Next.js 15 (App Router), TypeScript, Tailwind CSS 3. Product data comes from WordPress + WooCommerce.

Designed for a 390 x 844 px phone first, with a floating glass tab bar at the bottom. On desktop (1024 px and up) it has a glass header that settles into round buttons on scroll, 4-column grids and a three-column product page.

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
| `WP_URL` | WordPress base URL. Also feeds `images.remotePatterns`. |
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
app/            page routes + /api/cart, /api/checkout, /api/product, /api/revalidate, /api/search
components/     shared UI (SiteHeader, MenuPanel, BottomBar, SiteFooter, BagDrawer, SavedDrawer, SearchSheet, QuickAdd,
                ReelsViewer, ProductCard, ProductRow, ProductView, FilterSheet, home/*); Overlay + Motion hold the shared
                panel and scroll-in animation
lib/woo/        typed WooCommerce module (types, client, products, pages, cart)
lib/checkout.ts typed checkout contracts + PaymentStep placeholder
lib/auth.ts     typed account placeholder
lib/site.ts     nav, static imagery, swatch colours
```

## Instant updates (webhooks)

After deploying, set `WC_WEBHOOK_SECRET` on the host, then in WooCommerce → Settings → Advanced → Webhooks add one webhook each for Product created, updated, deleted and restored: Status Active, Delivery URL `https://your-site.com/api/revalidate`, the same secret, API v3. Without them, changes appear within about 10 minutes.

## Image speed

Resized images are created on the first request and then cached for 30 days. After each deploy run `npm run warm -- https://your-site.com` so shoppers don’t wait for that first one. Uploading photos under about 300 KB to WordPress also helps.

## Screens

| # | Route | Notes |
| --- | --- | --- |
| 1 | (removed) | Welcome splash removed: `/` is the storefront home |
| 2 | `/` (`/home` redirects) | Hero, categories, featured collection, shop by moment, shop this look, occasions, drifting picture row |
| 3 | `/shop` | Category picture cards |
| 4 | `/shop/[slug]` | Collection chips, filter panel (stock, colour, sort; takes effect on Apply); `/shop/all` lists everything |
| 5 | `/product/[slug]` | Facts, tall photo with zoom, options, size guide for belts, reviews, product rows, sticky phone bar |
| 6 | `/bag` | Store API cart |
| 7 | `/checkout` | Collects details and places the WooCommerce order |
| 8 | `/order-confirmed` | Order number and summary |
| 9 | `/saved` | Wishlist in localStorage, in-memory fallback with a visible notice |
| 10 | `/account` | Signed-out/in views; **placeholder** sign-in (`lib/auth.ts`) |
| 11 | `/search` | Debounced search, recent searches (localStorage) |
| 12 | Filter sheet | `components/FilterSheet.tsx`, opened from the category page |
| 13 | `/help` | Our story, care, delivery, returns, contact |

## Known gaps and decisions

- **Checkout** places real WooCommerce orders through the Store API (`app/api/checkout/route.ts`, `lib/woo/cart.ts`). It supports cash on delivery and bank transfer, and shows only what is enabled in WooCommerce. It takes no orders while the WooCommerce currency is not PKR or no supported payment method is enabled. Card payments need a gateway integration.
- **WooCommerce settings checkout depends on:** currency PKR, store country Pakistan, a delivery zone for Pakistan with rates, and Cash on delivery and/or Direct bank transfer enabled.
- **Order confirmation** shows a summary saved in the shopper’s browser tab when the order is placed; the WooCommerce email is the lasting record.
- **Arden Top-Handle variations have a price of 0 in the API** (and the stray size-less Sable Belt variations too). The UI shows "Price on request" and disables the add button for them. Set the variation prices in WooCommerce.
- Store currency is USD in WooCommerce; the app shows the amounts as PKR. Set the store currency to PKR so the two agree.
- Every page uses the espresso palette. Cormorant Garamond sets the wordmark and hero, DM Sans the interface, Parisienne the script titles (tokens in `app/globals.css` and `tailwind.config.ts`).
- Homepage pictures, headings and contact details are in `lib/home-content.ts`.
- Stories (tap the Z mark) show product photos until a `video` is set for each. Reviews come only from approved WooCommerce reviews; “Send us a review” opens WhatsApp.
- Product and variation photos have no alt text in WordPress; the app generates descriptive alt text. Add real alt text in the media library.
- Sub-filters on category pages are the colours present in that category (the catalogue has no subcategories).

## 390 px viewport checklist

All screens were checked in the browser pane at 390 x 844.

- [x] 2 Home (visual check done)
- [x] 3 Shop (visual check done)
- [x] 4 Category (visual check done)
- [x] 5 Product (visual check done), variant select + add to bag works
- [x] 6 Bag (visual check done), add/line items/totals from live Store API cart
- [x] 7 Checkout (visual check done)
- [x] 8 Order confirmed (visual check done)
- [x] 9 Saved (visual check done)
- [x] 10 Account (visual check done)
- [x] 11 Search (visual check done)
- [x] 12 Filter sheet (visual check done)

