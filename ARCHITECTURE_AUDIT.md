# ARCHITECTURE AUDIT — Remo.ma
**Date:** 2026-05-20
**Stack:** Next.js 15 App Router · TypeScript · Tailwind CSS · Framer Motion · WooCommerce REST API · Zustand · next-intl

---

## Executive Summary

Remo.ma is a well-structured, mobile-first Moroccan e-commerce front-end built on Next.js 15 App Router. The codebase demonstrates strong architectural discipline in its Server Component usage, centralized configuration, and bilingual support. The SEO layer is now production-grade with entity-rich JSON-LD across all routes. The main risks are concentrated in the absence of checkout/cart pages, a handful of orphaned components, and the coupling to WooCommerce without a caching layer.

**TypeScript:** 0 errors | **Active routes:** 4 | **Client components:** 43 | **Server components:** ~15

---

## Strengths

### 1. Server-First Architecture
The codebase correctly defaults to React Server Components. Route pages (`layout.tsx`, `page.tsx`, `product/[slug]/page.tsx`, `category/[slug]/page.tsx`) are all Server Components. Data fetching happens at the server level via `fetchHomepageData()` and the WooCommerce server layer, which means zero client-side waterfalls for the initial render.

### 2. Centralized Homepage Configuration
`src/config/homepage.config.ts` is the single source of truth for the entire homepage layout. Adding, removing, or reordering sections requires editing one file. The `SectionRenderer` pattern decouples layout from rendering logic and makes the homepage infinitely extensible without touching the render tree.

### 3. Production-Grade SEO Layer (newly added)
The SEO architecture now covers all critical surfaces:
- **`src/lib/seo/schemas.ts`** — 430-line pure TypeScript JSON-LD library (no JSX, no client code)
- **Organization + WebSite + LocalBusiness** injected globally via `layout.tsx`
- **Product schema** with Offer, shipping details, return policy, AggregateRating on every product page
- **BreadcrumbList** on product and category pages
- **ItemList + CollectionPage** on category pages
- **WebPage + FAQPage** on homepage (5 bilingual Q&A entries for LLM/GEO visibility)
- **robots.ts** and **sitemap.ts** (with hreflang alternates for fr/ar) are already in place

### 4. Bilingual with Full RTL Support
`next-intl` handles locale routing cleanly. Every component accepts `isRTL` or reads `locale` from params. RTL layout is handled via CSS `dir` attribute and Tailwind RTL utilities (`lg:col-start-2`, `flex-row-reverse`). The Arabic content is first-class — not an afterthought.

### 5. Performance Optimizations Applied
- `next/image` with AVIF/WebP, eager loading for LCP images (`loading={i < 6 ? 'eager' : 'lazy'}`)
- `dynamic()` imports for heavy components: SocialProofSection, ReviewsSection, LiveOrdersFeed
- `Suspense` boundaries around FilterBar and ProductGrid in the category page
- Gzip/Brotli compression enabled (`compress: true`)
- Immutable cache headers for static assets (`/_next/static/`, `/fonts/`)
- `optimizePackageImports: ['lucide-react']` active (framer-motion correctly excluded)

### 6. Mobile UX Layer
- `MobileBottomNav` — persistent bottom tab bar
- `FloatingCartButton` — always-accessible cart CTA
- `pb-[72px]` main padding prevents content hiding behind bottom nav
- `StickyBuyBar` on product page for mobile conversion
- Touch-friendly subcategory pills and filter bar

### 7. State Management (Zustand)
Clean separation: `cartStore.ts` (persisted) for cart state, `uiStore.ts` for ephemeral UI state (toasts, overlays). No Redux boilerplate. Persistence via Zustand `persist` middleware ensures cart survives page refreshes.

### 8. Security Headers
`X-Content-Type-Options`, `X-Frame-Options: DENY`, `X-XSS-Protection`, and `Referrer-Policy` headers applied globally via `next.config.ts`.

---

## Weaknesses

### 1. No Checkout or Cart Pages (Critical)
The most critical missing piece. The cart store (`cartStore.ts`) and `FloatingCartButton` exist, but there are no `/cart` or `/checkout` routes. Customers cannot complete a purchase. This is the highest-priority gap for conversion.

### 2. Orphaned Components — Dead Code (4 files)
Four components exist in `/src/components/home/` but are not referenced anywhere in the active codebase:
- `BrandStatement.tsx`
- `CollectionStory.tsx`
- `EditorialBreak.tsx`
- `EcosystemBanner.tsx`

These were part of a "homepage pacing" experiment that was rolled back. They increase bundle analysis noise and should be deleted when it is safe to do so.

### 3. TrustBar and MoroccoTrustBar Are Still Client Components
Both `TrustBar.tsx` and `MoroccoTrustBar.tsx` remain `'use client'` and use `useLocale()` from next-intl and Framer Motion animations. This adds client-side hydration cost for components that could be pure Server Components with CSS animations. They are above-the-fold and affect LCP/TBT.

### 4. `force-dynamic` on the Product Page
`product/[slug]/page.tsx` exports `export const dynamic = 'force-dynamic'`, which disables any ISR caching. Every product page visit triggers a WooCommerce API call. At scale, this will be a bottleneck and a cost driver.

### 5. WooCommerce File Fragmentation
Three WooCommerce files exist with unclear boundaries:
- `woocommerce.ts` — marked `'use client'` but used in server contexts
- `woocommerce.server.ts` — correct server-only fetching functions
- `woocommerce.client.ts` — client-side hooks

The `woocommerce.ts` file with `'use client'` at the top is a source of confusion and potential bugs if imported from a Server Component.

### 6. No Real Pagination in Category Page
The `total` count in the category page is estimated (`products.length < PER_PAGE ? ... : page * PER_PAGE + 1`), not fetched from the WooCommerce API. The WooCommerce API returns total counts in response headers (`x-wp-total`, `x-wp-totalpages`), which are not being used. This means pagination UI cannot be 100% accurate.

### 7. SearchOverlay Loaded with `ssr: false`
`Header.tsx` uses `dynamic(() => import('@/components/search/SearchOverlay'), { ssr: false })`. This is necessary for client interactivity, but the SearchOverlay code is never prerendered, adding a small delay on first open.

### 8. Vestigial Files
- `src/components/ui/LazyPurchaseToast.tsx` — stubbed to return `null`, serves no purpose
- `src/components/ui/ViewportReveal.tsx` — created but never imported
- These add noise to the codebase

---

## Technical Debt

| Item | Priority | Effort | Risk |
|------|----------|--------|------|
| Delete 4 orphaned home components | Low | 15 min | Zero (confirmed unused) |
| Delete LazyPurchaseToast + ViewportReveal stubs | Low | 5 min | Zero |
| Clarify woocommerce.ts / remove 'use client' | Medium | 1h | Low |
| Implement real WC pagination (x-wp-total headers) | Medium | 2h | Low |
| Convert TrustBar + MoroccoTrustBar to Server Components | Medium | 3h | Medium |
| Add ISR to product page (replace force-dynamic) | High | 2h | Medium |
| Add WooCommerce webhook for on-demand revalidation | High | 4h | Medium |
| Build cart page (/cart route) | Critical | 1-2 days | High |
| Build checkout page (/checkout route) | Critical | 3-5 days | High |

---

## Future Scaling Roadmap

### Phase 1 — Conversion (Immediate)
Complete the purchase funnel that is currently absent:
- `/cart` page with item list, quantity controls, order summary
- `/checkout` page with delivery address form, COD + CMI payment options
- Order confirmation page
- Email/SMS order notification
- This phase directly converts the existing SEO and UX investment into revenue.

### Phase 2 — Caching & Performance at Scale
- Replace `force-dynamic` on product pages with ISR (`revalidate: 3600`)
- Add a WooCommerce webhook endpoint (`/api/revalidate`) to purge ISR on product update
- Add Redis or edge caching for WooCommerce category listings
- Target: product pages serve from CDN cache, not origin, for 95%+ of traffic

### Phase 3 — Account & Loyalty
- User registration and login (email + phone OTP for Morocco)
- Order history and tracking
- Wishlist / saved items
- Address book for faster checkout
- Loyalty points system

### Phase 4 — Product Depth
- Product variants (size, color, storage) — currently the type system has no variant support
- Product bundles and upsells
- Recently viewed products (localStorage or server-side session)
- Stock alerts / back-in-stock notifications

### Phase 5 — Search & Discovery
- Replace the current client-side search with Algolia InstantSearch or Typesense
- Faceted filtering (brand, rating, availability) in category pages
- Autocomplete with product images in the search overlay
- "You might also like" AI recommendations

### Phase 6 — Analytics & Conversion Optimization
- Google Analytics 4 + Meta Pixel integration (via server-side events for iOS resilience)
- A/B testing on hero, product card CTAs, checkout flow
- Heatmaps (Hotjar) on product pages
- Cart abandonment recovery via SMS (popular in Morocco)

### Phase 7 — Seller & Inventory Operations
- Admin dashboard for product management (if moving away from WooCommerce admin)
- Inventory sync and low-stock alerts
- Bulk price updates
- Promotional campaign management tied to `homepage.config.ts` sections

### Phase 8 — International Expansion
- Add Mauritania and Tunisia as target markets (currency: MRU, TND)
- Third locale support in next-intl
- Region-specific pricing and shipping rules

---

## Accessibility Assessment

- `aria-label` and `aria-*` attributes are used in ~several components but coverage is inconsistent
- The category hero uses `aria-label={name}` correctly
- Interactive elements (buttons, links) generally have visible labels
- **Gap:** No `skip-to-content` link for keyboard users
- **Gap:** Color contrast in some dark hero sections may not meet WCAG AA for small text
- **Gap:** Modal/overlay focus trapping not audited
- **Recommended:** Run `axe-core` or Lighthouse accessibility audit before launch

---

## Ecommerce Conversion Assessment

| Signal | Status | Notes |
|--------|--------|-------|
| Clear product pricing | ✅ | Price + originalPrice displayed with discount % |
| Trust signals | ✅ | COD badge, TrustBar, MoroccoTrustBar, TrustBadges on product page |
| Social proof | ✅ | Reviews section, LiveOrdersFeed, SocialProofSection |
| Urgency / scarcity | ✅ | FlashDeals with countdown, viewer counts |
| Mobile buy flow | ⚠️ | StickyBuyBar exists but no checkout destination |
| Cart | ❌ | Store exists, UI exists — no cart page |
| Checkout | ❌ | Not built |
| Search | ✅ | SearchOverlay with SearchCombobox functional |
| Product gallery | ✅ | ProductGallery with zoom/thumbnails |
| Breadcrumbs | ✅ | On product + category pages |
| Category filtering | ✅ | FilterBar with sort + price range |
| WhatsApp support | ✅ | WhatsAppWidget component exists |

**Conversion bottleneck:** The entire purchase funnel ends at "Add to Cart" with nowhere to go. This is the single most important thing to fix before any marketing spend.

---

## Final Score by Dimension

| Dimension | Score | Notes |
|-----------|-------|-------|
| Scalability | 7/10 | Config-driven homepage ✅, no ISR ⚠️, no cart ❌ |
| Maintainability | 8/10 | Clean separation, some dead code ⚠️ |
| Performance | 7/10 | Good image/bundle opt, force-dynamic on products ⚠️ |
| Type Safety | 9/10 | 0 TS errors, strong types throughout |
| SEO | 9/10 | Full JSON-LD, sitemap, robots, hreflang, FAQPage for AI |
| Accessibility | 5/10 | Partial — needs audit |
| Ecommerce Conversion | 4/10 | No checkout funnel — critical gap |
| Mobile UX | 8/10 | Mobile-first, bottom nav, sticky buy bar |

**Overall: 7/10** — Excellent foundation, blocked on conversion by missing checkout.
