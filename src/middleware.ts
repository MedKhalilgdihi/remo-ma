/**
 * middleware.ts — Edge Middleware for Remo.ma
 *
 * Runs on Vercel Edge Runtime (V8 isolate, no Node.js APIs).
 * Responsibilities:
 *   1. i18n locale routing via next-intl
 *   2. Security headers injection at edge (before any page render)
 *   3. Markdown for agents: `Accept: text/markdown` on a page that has a
 *      Markdown twin (home, category, product, guide, comparison) → the twin, same URL
 *   4. Link header on the homepage (llms.txt, Markdown twin, MCP card)
 *   5. Unknown paths without a language answer 404, not a redirect
 *
 * Keep this file SLIM — every byte adds cold-start latency.
 * No Node.js imports (fs, path, crypto, Buffer) — Edge only.
 */

import createMiddleware from 'next-intl/middleware';
import { NextResponse }  from 'next/server';
import type { NextRequest } from 'next/server';
import { locales, defaultLocale } from './i18n/config';
import { isLocalizedRoute } from './i18n/routes';
import { markdownTwinPath, prefersMarkdown, homepageLinkHeader } from './lib/agents/negotiation';

// ── i18n middleware ───────────────────────────────────────────────────────────

const intlMiddleware = createMiddleware({
  locales,
  defaultLocale,
  localePrefix: 'always',
  localeDetection: false,
  // next-intl v4 sets a NEXT_LOCALE cookie by default. With localeDetection
  // off nothing ever reads it, and a Set-Cookie header on every page stops
  // CDN/browser caching — keep the v3 behaviour: no cookie.
  localeCookie: false,
  // No hreflang `Link` response header. next-intl's header gives x-default
  // as the URL WITHOUT a language (https://remo.ma/product/x), which only
  // 308-redirects to /fr/product/x: Googlebot read it on every page and
  // listed one such URL per page under "Page avec redirection" in Search
  // Console (724 in Dec 2026), and it contradicted the x-default of the HTML.
  // Every page already declares its hreflang (fr, ar, x-default → /fr/…) in
  // <head> via generateMetadata, and sitemap.xml repeats it.
  alternateLinks: false,
});

// ── Security headers (edge — applied before RSC render) ───────────────────────

/**
 * Google AdSense: script, ad requests, ad iframes, consent messages (Funding
 * Choices on *.google.com) and invalid-traffic checks (*.adtrafficquality.google).
 * Without these the CSP silently blocked adsbygoogle.js.
 * The AdSense script was removed from the layout on 2026-12-13; the origins
 * stay allowed because GA4 Google Signals also calls *.doubleclick.net and
 * *.google.com, and so ads can return without touching the CSP.
 */
const GOOGLE_ADS_ORIGINS = [
  'https://pagead2.googlesyndication.com',
  'https://*.googlesyndication.com',
  'https://*.doubleclick.net',
  'https://*.googleadservices.com',
  'https://*.googletagservices.com',
  'https://*.google.com',
  'https://*.gstatic.com',
  'https://*.adtrafficquality.google',
].join(' ');

/**
 * Google Tag Manager + Google Analytics 4 (components/analytics/Analytics.tsx).
 * GA4 sends hits to regional hosts (region1.google-analytics.com,
 * *.analytics.google.com), so www.google-analytics.com alone is not enough.
 * tagmanager.google.com serves the GTM preview (debug) mode.
 */
const GOOGLE_TAG_ORIGINS = [
  'https://*.googletagmanager.com',
  'https://*.google-analytics.com',
  'https://*.analytics.google.com',
  'https://tagmanager.google.com',
].join(' ');

const SECURITY_HEADERS: [string, string][] = [
  ['X-Content-Type-Options',    'nosniff'],
  ['X-Frame-Options',           'DENY'],
  ['X-XSS-Protection',          '1; mode=block'],
  ['Referrer-Policy',           'strict-origin-when-cross-origin'],
  ['Permissions-Policy',        'camera=(), microphone=(), geolocation=()'],
  ['Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload'],
  ['Content-Security-Policy',   [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline' 'unsafe-eval' ${GOOGLE_TAG_ORIGINS} https://connect.facebook.net ${GOOGLE_ADS_ORIGINS}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://www.googletagmanager.com https://tagmanager.google.com",
    "img-src 'self' https: data: blob:",
    "font-src 'self' https://fonts.gstatic.com",
    `connect-src 'self' ${GOOGLE_TAG_ORIGINS} https://www.facebook.com https://remo.ma https://api.remo.ma https://*.remo.ma ${GOOGLE_ADS_ORIGINS}`,
    // Ads render inside iframes from these origins (was 'none').
    `frame-src https://*.googletagmanager.com ${GOOGLE_ADS_ORIGINS}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self' https://remo.ma",
  ].join('; ')],
];

// ── Main handler ──────────────────────────────────────────────────────────────

export default function middleware(req: NextRequest): NextResponse {
  const { pathname, search } = req.nextUrl;
  const twin = markdownTwinPath(pathname, search);

  // Markdown for agents — same URL, Markdown body. Never stored by a shared
  // cache (private, no-store): a CDN must not hand it to a browser later.
  if (twin && prefersMarkdown(req.headers.get('accept'))) {
    const headers = new Headers(req.headers);
    headers.set('x-remo-markdown', 'negotiated');
    const md = NextResponse.rewrite(new URL(twin, req.url), { request: { headers } });
    md.headers.set('Vary', 'Accept');
    md.headers.set('Cache-Control', 'private, no-store');
    return md;
  }

  // Unknown page without a language (/wp-admin, /xyz-123): no 308 to
  // /fr/xyz-123 but a 404 at the same URL. It is rendered from /fr/xyz-123
  // (internal rewrite, French 404 page of app/not-found.tsx): left as is,
  // /xyz-123 would match [locale] with locale "xyz-123", and the 404 came
  // back as an empty error shell. Pages that exist under app/[locale] still
  // get /fr added (see i18n/routes.ts).
  if (!isLocalizedRoute(pathname)) {
    const url = req.nextUrl.clone();
    url.pathname = `/${defaultLocale}${pathname}`;
    const missing = NextResponse.rewrite(url);
    for (const [key, value] of SECURITY_HEADERS) missing.headers.set(key, value);
    return missing;
  }

  // Run i18n routing — returns a redirect or a pass-through response
  let res = intlMiddleware(req) as NextResponse;

  // next-intl adds the language with a TEMPORARY redirect (307):
  // /livraison → /fr/livraison. Search Console then keeps the old URL as
  // "Page avec redirection" and does not pass its signals on. The French
  // page is the permanent address (localeDetection is off), so say so: 308.
  const location = res.headers.get('location');
  if (location && (res.status === 307 || res.status === 302)) {
    const permanent = NextResponse.redirect(new URL(location, req.url), 308);
    for (const cookie of res.cookies.getAll()) permanent.cookies.set(cookie);
    res = permanent;
  }

  // Inject security headers on every response
  for (const [key, value] of SECURITY_HEADERS) {
    res.headers.set(key, value);
  }

  // "/" answers Markdown or a redirect depending on Accept: a cache must not
  // replay the redirect to an agent. Only "/" (a tiny redirect) says so; the
  // HTML pages do not, to keep them cacheable by hcdn (a cached HTML page
  // sent to an agent is harmless, a Markdown answer is never stored).
  if (pathname === '/') res.headers.append('Vary', 'Accept');

  // Pages are stored on our server (`revalidate` in each page), which the
  // WooCommerce webhook clears at once. Nobody else may keep them: after a
  // deploy, a copy held by a CDN would ask for script files that are gone.
  // Browsers ask again each time (a 304 when nothing changed), and unlike the
  // former "no-store" they can show the previous page at once on "back".
  if (!location) res.headers.set('Cache-Control', 'private, max-age=0, must-revalidate');

  // Homepage: advertise the machine-readable resources (RFC 8288)
  if (pathname === '/' || pathname === '/fr' || pathname === '/ar') {
    res.headers.set('Link', homepageLinkHeader(pathname === '/ar' ? 'ar' : 'fr'));
  }

  return res;
}

// ── Matcher — exclude static files, _next internals, API routes ───────────────

export const config = {
  matcher: [
    // Match all paths EXCEPT:
    //   _next/static  — pre-built static files
    //   _next/image   — image optimisation CDN
    //   _vercel       — Vercel internals
    //   api/          — API route handlers (have their own runtime)
    //   *.ext         — any file with an extension (images, fonts, etc.)
    '/((?!_next/static|_next/image|_vercel|api/|.*\\..*).*)',
  ],
};
