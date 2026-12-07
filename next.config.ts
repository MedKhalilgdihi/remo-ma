import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig: NextConfig = {

  // ── Build ──────────────────────────────────────────────────────────────────
  eslint:     { ignoreDuringBuilds: false },
  typescript: { ignoreBuildErrors: false },

  // ── Image optimisation ────────────────────────────────────────────────────
  images: {
    // AVIF served first (30-50% smaller than WebP), WebP fallback.
    // Next.js negotiates via Accept header — zero JS, pure HTTP.
    formats: ['image/avif', 'image/webp'],

    // Exact spec: 5 device breakpoints × 4 fixed sizes = 20 slots per image.
    // Combined with 2 formats (AVIF + WebP): 40 max cache entries per image URL.
    // Previous config (8×8) generated 128 — 3× more.
    deviceSizes: [640, 768, 1024, 1280, 1536],
    imageSizes:  [64, 128, 256, 384],

    // 90 days (7,776,000 s). Product images rarely change after publication.
    // Longer TTL = fewer re-transformation events on Vercel quota.
    minimumCacheTTL: 7776000,

    dangerouslyAllowSVG: false,
    remotePatterns: [
      { protocol: 'https', hostname: 'remo.ma' },
      { protocol: 'https', hostname: '*.remo.ma' },
      { protocol: 'https', hostname: 'cdn.remo.ma' },
      { protocol: 'https', hostname: 'api.remo.ma' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'http',  hostname: 'localhost' },
    ],
  },

  // ── Bundle optimisation ───────────────────────────────────────────────────
  experimental: {
    optimizePackageImports: [
      'lucide-react',
      'next-intl',
    ],
  },

  compress:       true,
  poweredByHeader: false,

  // ── Redirects — old URLs, ONE permanent hop to the final /fr/ page ─────────
  // Search Console (Dec 2026) listed 491 "pages avec redirection" and ~175
  // 404 / 4xx: URLs of the old WordPress shop (remo.ma/produit/…,
  // /categorie-produit/protection/coques-iphone/, /panier/…) and of the first
  // sitemap without language (/product/…). They used to chain
  // /produit/x → /product/x → (307) /fr/product/x, and nested categories 404ed.
  // Order matters: the first matching rule wins.
  async redirects() {
    return [
      // Products
      { source: '/produit/:slug',                          destination: '/fr/product/:slug',      permanent: true },
      { source: '/blog/produit/:slug',                     destination: '/fr/product/:slug',      permanent: true },
      { source: '/:locale(fr|ar)/produit/:slug',           destination: '/:locale/product/:slug', permanent: true },
      { source: '/product/:slug',                          destination: '/fr/product/:slug',      permanent: true },

      // Categories — WooCommerce nested them (parent/child) and paginated them
      { source: '/categorie-produit/:slug/page/:page',          destination: '/fr/category/:slug', permanent: true },
      { source: '/categorie-produit/:parent/:slug/page/:page',  destination: '/fr/category/:slug', permanent: true },
      { source: '/categorie-produit/:a/:b/:slug/page/:page',    destination: '/fr/category/:slug', permanent: true },
      { source: '/categorie-produit/:slug',                     destination: '/fr/category/:slug', permanent: true },
      { source: '/categorie-produit/:parent/:slug',             destination: '/fr/category/:slug', permanent: true },
      { source: '/categorie-produit/:a/:b/:slug',               destination: '/fr/category/:slug', permanent: true },
      { source: '/:locale(fr|ar)/categorie-produit/:slug',          destination: '/:locale/category/:slug', permanent: true },
      { source: '/:locale(fr|ar)/categorie-produit/:parent/:slug',  destination: '/:locale/category/:slug', permanent: true },
      { source: '/category/:slug',                              destination: '/fr/category/:slug', permanent: true },

      // WooCommerce / WordPress pages
      { source: '/panier',              destination: '/fr/cart',     permanent: true },
      { source: '/commande/:path*',     destination: '/fr/checkout', permanent: true },
      { source: '/mon-compte/:path*',   destination: '/fr',          permanent: true },
      { source: '/produit-etiquette/:path*', destination: '/fr',     permanent: true },
      { source: '/boutique',            destination: '/fr/deals',    permanent: true },
      { source: '/shop',                destination: '/fr/deals',    permanent: true },
      { source: '/blog',                destination: '/fr',          permanent: true },
      { source: '/blog/:path*',         destination: '/fr',          permanent: true },
    ];
  },

  // ── Cache headers ──────────────────────────────────────────────────────────
  // Security headers are in middleware.ts (edge — runs before RSC render).
  // Only cache-related headers remain here since middleware matcher excludes static assets.
  async headers() {
    return [
      {
        source: '/_next/static/(.*)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/fonts/(.*)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/_next/image(.*)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }],
      },
      {
        source: '/(.*)\\.(ico|png|jpg|jpeg|gif|svg|webp|avif|woff|woff2)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }],
      },
      {
        source: '/api/(.*)',
        headers: [{ key: 'Cache-Control', value: 'no-store, no-cache, must-revalidate' }],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
