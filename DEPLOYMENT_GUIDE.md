# Remo.ma — Vercel Production Deployment Guide

> Last updated: May 2026  
> Stack: Next.js 15 (App Router) · TypeScript · Tailwind CSS · WooCommerce REST API v3  
> Hosting: Vercel (frontend) + Hostinger (WordPress/WooCommerce backend)

---

## Table of Contents

1. [Required Environment Variables](#1-required-environment-variables)
2. [Pre-Deployment Checklist](#2-pre-deployment-checklist)
3. [Deployment Steps](#3-deployment-steps)
4. [Vercel Configuration](#4-vercel-configuration)
5. [WooCommerce Setup](#5-woocommerce-setup)
6. [DNS & Domain Configuration](#6-dns--domain-configuration)
7. [ISR & Revalidation](#7-isr--revalidation)
8. [Troubleshooting Guide](#8-troubleshooting-guide)
9. [Performance Recommendations](#9-performance-recommendations)
10. [Monitoring & Logs](#10-monitoring--logs)

---

## 1. Required Environment Variables

Set all of these in **Vercel → Project → Settings → Environment Variables**.  
Copy `.env.local.example` as your reference. Never commit `.env.local` to git.

### Core WooCommerce API (REQUIRED)

| Variable | Description | Example |
|---|---|---|
| `WC_API_URL` | Full WC REST API base URL via the `api.remo.ma` subdomain | `https://api.remo.ma/wp-json/wc/v3` |
| `WC_CONSUMER_KEY` | WooCommerce REST API consumer key | `ck_abc123...` |
| `WC_CONSUMER_SECRET` | WooCommerce REST API consumer secret | `cs_xyz789...` |
| `WC_HOST` | **Leave UNSET** (Dec 2026 setup). Only set it if `WC_API_URL` uses a bare IP | — |

**`WC_HOST` (updated Dec 2026):** `api.remo.ma` is now its own WordPress site on Hostinger (own files, own database, own SSL, behind Hostinger CDN). The request must therefore carry `Host: api.remo.ma` — which is what the code sends by default. Setting `WC_HOST=remo.ma` (the old shared-vhost trick) would route API calls to the other WordPress install, or to Vercel itself once `remo.ma` points to Vercel. `src/lib/woocommerce.server.ts` only overrides Host when `WC_API_URL` is a bare IP or `WC_HOST` is explicitly set.

**How to generate WooCommerce API keys:**
1. WordPress Admin (`https://api.remo.ma/wp-admin`) → WooCommerce → Settings → Advanced → REST API
2. Click **Add Key**
3. Description: `Vercel Production`, User: admin, Permissions: **Read/Write** — checkout creates orders through `/api/orders` with these same keys; Read-only keys make every order fail
4. Copy the Consumer Key and Consumer Secret immediately (shown only once)

### GEO / Contact (RECOMMENDED)

| Variable | Description | Example |
|---|---|---|
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Real WhatsApp support number, international digits. Published in JSON-LD only when set (placeholders are rejected) | `2126XXXXXXXX` |
| `INDEXNOW_KEY` | Optional: overrides the built-in IndexNow key (Bing/Copilot, Yandex…). Served at `/indexnow-key.txt`; webhooks ping IndexNow automatically | `openssl rand -hex 16` |

### Public Site Metadata (REQUIRED)

| Variable | Description | Example |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL (no trailing slash) | `https://remo.ma` |
| `NEXT_PUBLIC_SITE_NAME` | Site display name | `Remo.ma` |
| `NEXT_PUBLIC_SITE_DESCRIPTION` | Default meta description | `Votre boutique en ligne marocaine` |

### Revalidation Secret (REQUIRED)

| Variable | Description | How to generate |
|---|---|---|
| `REVALIDATION_SECRET` | Shared secret for on-demand ISR revalidation webhook | `openssl rand -hex 32` |

This secret must match what you configure in the WooCommerce webhook URL (see [Section 7](#7-isr--revalidation)).

### Analytics (OPTIONAL)

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_GA_ID` | Google Analytics 4 Measurement ID (`G-XXXXXXXXXX`) |
| `NEXT_PUBLIC_META_PIXEL_ID` | Meta / Facebook Pixel ID |

### Legacy WooCommerce Page URLs (OPTIONAL)

| Variable | Description | Default |
|---|---|---|
| `NEXT_PUBLIC_CART_URL` | WordPress-hosted cart page | `https://remo.ma/cart` |
| `NEXT_PUBLIC_CHECKOUT_URL` | WordPress-hosted checkout page | `https://remo.ma/checkout` |
| `NEXT_PUBLIC_ACCOUNT_URL` | WordPress-hosted account page | `https://remo.ma/mon-compte` |

---

## 2. Pre-Deployment Checklist

Run through this before every production deployment.

### Code Quality
- [ ] `npx tsc --noEmit --skipLibCheck` → 0 errors
- [ ] `npx next build` completes locally without errors
- [ ] No `console.log` debug statements left in production code (use `log.debug` which is dev-only)

### Environment Variables
- [ ] All REQUIRED variables are set in Vercel dashboard
- [ ] `WC_API_URL` points to `https://api.remo.ma/wp-json/wc/v3` (NEVER `https://remo.ma/...` — once remo.ma points to Vercel, Next.js would call itself)
- [ ] `WC_HOST` is **NOT** set (unless `WC_API_URL` is a bare IP)
- [ ] `REVALIDATION_SECRET` is a strong random hex (min 32 chars)
- [ ] WooCommerce API keys have **Read/Write** permission (checkout creates orders)

### DNS
- [ ] `api.remo.ma` A record → Hostinger (unchanged; not Vercel)
- [ ] `remo.ma` A record + `www` CNAME → the values shown on the Vercel domain card
- [ ] Old `remo.ma` A **and AAAA** records (Hostinger CDN) deleted; MX/TXT untouched
- [ ] DNS propagation confirmed (`dig api.remo.ma` returns correct IP)

### WooCommerce
- [ ] REST API enabled in WordPress
- [ ] Permalinks set to Post name (`/%postname%/`) — required for REST API
- [ ] Product images accessible via `https://api.remo.ma/wp-content/uploads/...`
- [ ] Revalidation webhook configured (see Section 7)

---

## 3. Deployment Steps

### First-Time Deployment

```bash
# 1. Install Vercel CLI globally
npm install -g vercel

# 2. Login
vercel login

# 3. Link project (run once in project root)
vercel link

# 4. Set environment variables (or do it in the dashboard)
vercel env add WC_API_URL production
vercel env add WC_CONSUMER_KEY production
vercel env add WC_CONSUMER_SECRET production
# (do NOT add WC_HOST — see Section 1)
vercel env add NEXT_PUBLIC_SITE_URL production
vercel env add NEXT_PUBLIC_SITE_NAME production
vercel env add NEXT_PUBLIC_SITE_DESCRIPTION production
vercel env add REVALIDATION_SECRET production

# 5. Deploy to production
vercel --prod
```

### Subsequent Deployments (Windows)

Use the included `deploy-vercel.bat` script which handles the OneDrive → local copy → deploy workflow:

```batch
deploy-vercel.bat
```

The script:
1. Copies all source files from `C:\Users\hh\OneDrive - um5.ac.ma\Documents\Claude\Projects\remo.ma` to `C:\Projects\remo.ma`
2. Runs `npm install` if `node_modules` is missing
3. Runs `npx vercel --prod` from the local copy

### Preview Deployments

```bash
vercel  # (without --prod) — creates a preview URL for testing
```

---

## 4. Vercel Configuration

The `vercel.json` file at the project root configures the following:

### Region
```json
"regions": ["cdg1"]
```
Paris region — lowest latency from Morocco. Hostinger EU servers are also in Europe, minimizing API round-trip times.

### Function Timeouts

| Route | Timeout | Memory | Reason |
|---|---|---|---|
| `/api/orders` | 30s | 512 MB | Order creation + WC API call |
| `/api/revalidate` | 15s | 256 MB | ISR revalidation trigger |
| `/api/track-order` | 15s | 256 MB | Order status lookup |
| `/api/search` | 10s | 256 MB | Product search |
| Homepage (`/[locale]`) | 20s | 512 MB | Multiple WC API calls (products, categories) |
| Category page | 20s | 512 MB | Products + subcategories |

### Security Headers (applied to all routes)

All responses include:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`

### Cache Headers

| Route pattern | Cache-Control |
|---|---|
| `/_next/static/*` | `public, max-age=31536000, immutable` |
| `/_next/image*` | `public, max-age=86400, stale-while-revalidate=604800` |
| `/fonts/*` | `public, max-age=31536000, immutable` |
| `/api/*` | `no-store, no-cache, must-revalidate` |

### Cron Job

The homepage is automatically revalidated every 6 hours:
```json
{
  "path": "/api/revalidate?secret=REVALIDATION_SECRET_PLACEHOLDER&path=/",
  "schedule": "0 */6 * * *"
}
```

**Important:** Replace `REVALIDATION_SECRET_PLACEHOLDER` in `vercel.json` with your actual secret, or use a Vercel environment variable reference. The cron runs from Vercel's infrastructure so it needs the real secret value.

---

## 5. WooCommerce Setup

### Enable REST API
1. WordPress Admin → WooCommerce → Settings → Advanced → REST API
2. Ensure REST API is enabled (it is by default in WooCommerce 3+)

### Permalink Structure (Critical)
1. WordPress Admin → Settings → Permalinks
2. Select **Post name** (`/%postname%/`)
3. Save changes — this must be done even if it looks already selected

Without the correct permalink structure, WooCommerce REST API returns 404 for all endpoints.

### API Key Permissions
- Use **Read** permission for the Vercel frontend (no write access needed)
- If you add an order creation flow through the Next.js API, create a separate key with Read/Write

### Product Images
Product images must be accessible at `https://api.remo.ma/wp-content/uploads/...`. The `next.config.ts` includes `api.remo.ma` in the allowed `remotePatterns` for Next.js Image Optimization.

Verify images work:
```bash
curl -I https://api.remo.ma/wp-content/uploads/2024/01/product.jpg
# Should return HTTP 200
```

### Category Setup for Navigation
The site uses WooCommerce categories with a parent/child structure:
- Top-level categories appear in main navigation
- Subcategories appear on category pages and in SubcategoryColorCards components
- Categories with `parent: 0` are top-level

---

## 6. DNS & Domain Configuration

### Required DNS Records

| Type | Name | Value | Purpose |
|---|---|---|---|
| A | `api` | Hostinger IPs (leave as is) | WooCommerce backend + wp-admin (bypasses Vercel) |
| A | `@` (root) | Value on the Vercel domain card (usually `76.76.21.21`) | Main site on Vercel |
| CNAME | `www` | Project-specific value on the Vercel domain card (e.g. `xxxx.vercel-dns-017.com`) | www → Vercel (redirected to remo.ma) |
| MX / TXT | `@` | Leave unchanged (`mx1/mx2.hostinger.com`, SPF, DKIM) | Email stays on Hostinger |

DNS for remo.ma is hosted at **Hostinger** (nameservers `*.dns-parking.com`).

**Hostinger specifics (state on 4 Dec 2026):**
1. hPanel → Websites → remo.ma → **disable Hostinger CDN** first — while it is on, Hostinger manages the root A/AAAA records and the `www` CNAME (`www.remo.ma.cdn.hstgr.net`).
2. hPanel → Domains → remo.ma → DNS records: delete the root **A** records (`145.223.124.176`, `147.79.72.181`), the root **AAAA** records (`2a02:4780:…`) and the `www` CNAME; then add the Vercel A + CNAME. Leftover AAAA records send IPv6 visitors to Hostinger and block Vercel verification.
3. Do **not** delete the remo.ma website in hPanel: `api.remo.ma` lives under it.

### Vercel Domain Setup
1. Vercel Dashboard → Project → Settings → Domains
2. Add `remo.ma` (primary) and `www.remo.ma` (redirect to `remo.ma`)
3. Copy the exact values from the domain card into Hostinger — they can differ per project

### Verify DNS
```bash
# Verify api.remo.ma goes to Hostinger (not Vercel)
dig api.remo.ma +short
# Should return Hostinger IP, NOT Vercel IPs (76.76.21.x)

# Verify remo.ma goes to Vercel
dig remo.ma +short
# Should return Vercel IPs
```

---

## 7. ISR & Revalidation

### How ISR Works in This Project

Pages use Incremental Static Regeneration with `revalidate = 120` (2 minutes) as the background refresh interval. This means:
- First visitor after 2 minutes triggers a background regeneration
- All visitors see cached content — no cold fetch latency
- Product updates in WooCommerce appear within ~2 minutes automatically

### On-Demand Revalidation via Webhooks

For instant updates when products/categories change in WooCommerce:

**1. Create a WooCommerce Webhook:**
- WordPress Admin → WooCommerce → Settings → Advanced → Webhooks
- Click **Add Webhook**
- Name: `Vercel Revalidate`
- Status: Active
- Topic: **Product updated** (create one for each: Product created, Product updated, Product deleted)
- Delivery URL: `https://remo.ma/api/revalidate?secret=YOUR_REVALIDATION_SECRET&path=/`
- Secret: (can be left blank — we use the query param secret)
- API Version: WP REST API Integration v3

**2. Revalidation Endpoint:**
The `/api/revalidate` route handler accepts:
```
GET/POST /api/revalidate?secret=SECRET&path=/path-to-revalidate
```

Paths you can revalidate:
- `/` — homepage (all locales)
- `/category/phones` — specific category page
- `/products/[slug]` — specific product page

### Manual Revalidation

Trigger revalidation from the command line:
```bash
curl "https://remo.ma/api/revalidate?secret=YOUR_SECRET&path=/"
# Returns: {"revalidated":true,"now":"2026-05-25T..."}
```

### Cron Revalidation (Automatic)

The `vercel.json` cron job revalidates the homepage every 6 hours even without webhook triggers. This ensures the homepage stays fresh for cron-based product promotions.

---

## 8. Troubleshooting Guide

### WooCommerce API Returns 401 Unauthorized

**Cause:** Wrong consumer key/secret, or API credentials expired.

**Fix:**
1. Check `WC_CONSUMER_KEY` and `WC_CONSUMER_SECRET` in Vercel env vars
2. Verify keys in WordPress: WooCommerce → Settings → Advanced → REST API
3. Regenerate keys if needed — update both Vercel env vars

### WooCommerce API Returns 404

**Cause:** WordPress permalink structure not set to Post name.

**Fix:**
1. WordPress Admin → Settings → Permalinks
2. Select **Post name**, click Save
3. Even if already selected, click Save again to flush rewrite rules

### Images Not Loading / Next.js Image Optimization Error

**Cause:** `api.remo.ma` not in `next.config.ts` remotePatterns.

**Fix:** Verify `next.config.ts` includes:
```ts
{
  protocol: 'https',
  hostname: 'api.remo.ma',
  pathname: '/wp-content/uploads/**',
}
```

### "ECONNREFUSED" or "fetch failed" in Vercel Logs

**Cause:** `api.remo.ma` DNS not resolving, or Hostinger server down.

**Fix:**
1. Check `dig api.remo.ma +short` returns the correct Hostinger IP
2. Check Hostinger server status in control panel
3. Test API directly: `curl https://api.remo.ma/wp-json/wc/v3/products -u ck_xxx:cs_xxx`

### API Calls Timing Out (504 Gateway Timeout)

**Cause:** WooCommerce query too slow, or function timeout too short.

**Fix:**
1. Check Vercel function timeout in `vercel.json` (increase if needed, max 300s on Pro)
2. Enable object caching in WordPress (WP Redis or W3 Total Cache)
3. The `wcFetch` function automatically retries 429/5xx with exponential backoff (max 2 retries)

### Middleware Edge Runtime Error

**Cause:** Using Node.js APIs (fs, path, etc.) in `middleware.ts`.

**Fix:** Middleware runs on Vercel Edge Runtime (V8 isolate). Only use:
- `NextResponse`, `NextRequest` from `next/server`
- Standard Web APIs (fetch, Headers, URL, etc.)
- Never import from `node:*` or use `require()`

### ISR Not Updating After Product Changes

**Cause:** Webhook not configured, or revalidation secret mismatch.

**Fix:**
1. Check webhook delivery log in WordPress: WooCommerce → Settings → Advanced → Webhooks → click webhook → Delivery log
2. Verify `REVALIDATION_SECRET` matches the `?secret=` query param in webhook URL
3. Manually trigger: `curl "https://remo.ma/api/revalidate?secret=SECRET&path=/"`

### `next-intl` Locale Not Detected

**Cause:** `localeDetection: false` is intentional — locale is always in the URL path (`/fr/`, `/ar/`).

**Expected behavior:**
- `/` redirects to `/fr/` (default locale)
- `/ar/` shows Arabic version
- No browser language detection — always explicit

### Zustand Hydration Mismatch Warning

**Cause:** Zustand `persist` middleware (cart state) initializes from `localStorage` on client, causing SSR/client mismatch.

**Fix:** This is expected behavior. The `useStore` hook uses `useHydration` pattern to avoid SSR mismatches. If you see hydration warnings, ensure cart components are wrapped in `<ClientOnly>` or use `dynamic(() => import(...), { ssr: false })`.

---

## 9. Performance Recommendations

### Image Optimization

1. **Use Next.js `<Image>` for all product images** — automatic WebP conversion, lazy loading, and size optimization
2. **Set explicit `width` and `height`** on all Image components to prevent layout shift (CLS)
3. **Use `priority` prop on above-the-fold images** (hero, first product card in grid)
4. **WooCommerce image sizes:** Configure WooCommerce to generate multiple thumbnail sizes (Appearance → Customize → WooCommerce → Product Images)

### API Performance

1. **ISR cache is your best friend** — most pages serve from cache, zero WC API calls for cached requests
2. **The `wcFetch` function** has a 9-second timeout and 2 automatic retries for 5xx errors
3. **Avoid waterfall fetches** — use `Promise.all()` when fetching multiple independent resources:
   ```ts
   const [products, categories] = await Promise.all([
     getProducts({ per_page: 8 }),
     getCategories(),
   ]);
   ```

### Vercel Cold Starts

Cold start mitigation is built in:
- Server Components reduce JavaScript bundle size
- API routes are Node.js runtime (not Edge) for full Node.js compatibility
- Function memory set to 512 MB for critical routes (higher memory = faster cold start)
- `cdg1` region keeps Vercel close to Hostinger EU servers

### Bundle Size

1. Run `npx @next/bundle-analyzer` to identify large dependencies
2. Use dynamic imports for heavy components not needed on initial render:
   ```ts
   const HeavyComponent = dynamic(() => import('./HeavyComponent'));
   ```
3. Framer Motion is tree-shaken automatically — import only what you use:
   ```ts
   import { motion } from 'framer-motion'; // OK
   ```

### Database / WooCommerce Optimization

1. **Enable object caching on Hostinger** — WP Redis plugin or Hostinger's built-in Redis
2. **Install WP Performance Optimization** plugin or WP Rocket for server-side caching
3. **Limit products per page** — the API currently fetches `per_page: 20` max; avoid large `per_page` values
4. **Use WooCommerce product attributes** carefully — complex meta queries slow down API responses

### Core Web Vitals Targets

| Metric | Target | Current lever |
|---|---|---|
| LCP (Largest Contentful Paint) | < 2.5s | ISR cache, `priority` on hero images |
| CLS (Cumulative Layout Shift) | < 0.1 | Explicit image dimensions, font `display: swap` |
| FID / INP (Interaction to Next Paint) | < 200ms | Minimal client JS, Server Components |
| TTFB (Time to First Byte) | < 800ms | ISR cache hits return in ~50ms from Vercel edge |

---

## 10. Monitoring & Logs

### Vercel Log Drain

The project uses a structured JSON logger (`src/lib/logger.ts`) that outputs NDJSON compatible with Vercel Log Drain. In production, all log entries look like:

```json
{"ts":"2026-05-25T10:00:00.000Z","level":"info","ns":"wc:fetch","msg":"getProducts completed","ms":230,"count":20}
```

### Viewing Logs

**Vercel Dashboard:**
- Project → Deployments → [deployment] → Functions → [route] → Logs

**Vercel CLI (real-time):**
```bash
vercel logs --follow
```

**Filter by namespace:**
```bash
vercel logs | grep '"ns":"wc:fetch"'
```

### Key Log Namespaces

| Namespace | What it logs |
|---|---|
| `wc:fetch` | Every WooCommerce API call: latency, response count, errors |
| `wc:retry` | Retry attempts (429, 5xx), with attempt number and delay |
| `wc:timeout` | Requests that exceeded 9-second timeout |
| `wc:init` | Startup validation (missing env vars) |

### Setting Up Vercel Log Drain (Optional)

For long-term log retention, configure a Log Drain:
1. Vercel Dashboard → Team Settings → Log Drains
2. Add a drain to Datadog, Logtail, or any NDJSON-compatible destination
3. The structured JSON format from `logger.ts` works natively with all major providers

### Error Alerting

Consider setting up Vercel's built-in error notifications:
- Vercel Dashboard → Project → Settings → Notifications
- Get Slack/email alerts on deployment failures and function errors

---

## Quick Reference

```bash
# Deploy to production
vercel --prod

# Check TypeScript
npx tsc --noEmit --skipLibCheck

# Local dev
npm run dev

# Test WC API connectivity
curl "https://api.remo.ma/wp-json/wc/v3/products?per_page=1" \
  -u "ck_YOUR_KEY:cs_YOUR_SECRET"

# Manual revalidation
curl "https://remo.ma/api/revalidate?secret=YOUR_SECRET&path=/"

# View production logs
vercel logs --follow

# Generate new revalidation secret
openssl rand -hex 32
```

---

*Guide maintained alongside the codebase. Update this file whenever deployment configuration changes.*
