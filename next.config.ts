import path from 'node:path';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

// ── Metadata in <head> for crawlers and agents that do not run JavaScript ────
// Since Next 15.2, generateMetadata output (title, description, canonical,
// hreflang, robots, Open Graph) is STREAMED into <body> for any user agent
// not in Next's "HTML-limited bots" list; React moves it into <head> only
// once JavaScript runs. GPTBot, ClaudeBot, PerplexityBot, OAI-SearchBot…
// are not in that list and do not run JavaScript: they received <title> and
// <link rel="canonical"> inside <body> (seen live with the W3C checker, Dec
// 2026), where crawlers ignore canonical and hreflang. This list = Next's
// default (next/dist/shared/lib/router/utils/html-bots.js, 15.5) + AI
// crawlers, search bots and HTTP tools. Browsers keep streaming.
const NEXT_DEFAULT_HTML_LIMITED_BOTS = String.raw`[\w-]+-Google|Google-[\w-]+|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight`;
const AGENTS_AND_TOOLS = String.raw`Googlebot|GPTBot|OAI-SearchBot|ChatGPT-User|ClaudeBot|Claude-User|Claude-SearchBot|anthropic-ai|PerplexityBot|Perplexity-User|meta-externalagent|meta-externalfetcher|Amazonbot|CCBot|Bytespider|cohere-ai|DuckAssistBot|MistralAI-User|YouBot|Diffbot|HeadlessChrome|Validator|bot\b|crawler|spider|curl|Wget|python-requests|node-fetch|axios|Go-http-client`;

const nextConfig: NextConfig = {

  // ── Crawlers get metadata in <head> (see the note above) ──────────────────
  htmlLimitedBots: new RegExp(`${NEXT_DEFAULT_HTML_LIMITED_BOTS}|${AGENTS_AND_TOOLS}`, 'i'),

  // ── Build ──────────────────────────────────────────────────────────────────
  eslint:     { ignoreDuringBuilds: false },
  typescript: { ignoreBuildErrors: false },

  // ── Image optimisation ────────────────────────────────────────────────────
  images: {
    // WebP only (Dec 2026). AVIF was served first, but on our own Node.js
    // server (Hostinger, no image CDN) every AVIF version costs several times
    // the CPU of a WebP one, for each width, after every redeploy (the image
    // cache lives in .next/cache). Every phone in our market reads WebP.
    formats: ['image/webp'],

    // Only the qualities the components use (75 = next/image default,
    // 85 = product gallery).
    // Without this list any ?q=1…100 was accepted, so one photo could be
    // re-encoded hundreds of times by changing the query string.
    qualities: [60, 65, 70, 72, 75, 85],

    // Exact spec: 5 device breakpoints × 4 fixed sizes = 20 slots per image
    // and per quality, in one format (WebP).
    deviceSizes: [640, 768, 1024, 1280, 1536],
    imageSizes:  [64, 128, 256, 384],

    // 90 days (7,776,000 s). Product images rarely change after publication.
    // Longer TTL = fewer re-transformation events on Vercel quota.
    minimumCacheTTL: 7776000,

    dangerouslyAllowSVG: false,
    // Our own hosts only. images.unsplash.com and http://localhost were
    // allowed but never used: anyone could make this server download and
    // re-encode any Unsplash photo through /_next/image.
    remotePatterns: [
      { protocol: 'https', hostname: 'remo.ma' },
      { protocol: 'https', hostname: '*.remo.ma' },
      { protocol: 'https', hostname: 'cdn.remo.ma' },
      { protocol: 'https', hostname: 'api.remo.ma' },
    ],
  },

  // ── Bundle optimisation ───────────────────────────────────────────────────
  experimental: {
    optimizePackageImports: [
      'lucide-react',
      'next-intl',
    ],
    // One libvips thread per image (Next's default is half the CPU cores
    // the machine reports — on shared hosting that is the whole physical
    // server, far above our plan's share, so bursts hit the CPU limit).
    imgOptConcurrency: 1,
  },

  // ── React fix: filters, sort and page links that stayed stuck ─────────────
  // One line of the React inside Next (src/webpack/react-lost-navigation.cjs says
  // why, and when to remove it). Browser bundle of `next build` only.
  webpack(config, { dev, isServer }) {
    if (!dev && !isServer) {
      config.module.rules.push({
        test: /next[\\/]dist[\\/]compiled[\\/]react-dom[\\/]cjs[\\/]react-dom-client\.production\.js$/,
        use:  [{ loader: path.resolve('src/webpack/react-lost-navigation.cjs') }],
      });
    }
    // Shorter markup for the icons, server and browser alike (light-icons.cjs)
    config.module.rules.push({
      test: /lucide-react[\\/]dist[\\/]esm[\\/]Icon\.js$/,
      use:  [{ loader: path.resolve('src/webpack/light-icons.cjs') }],
    });
    return config;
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
      // www.remo.ma answered 200 with a copy of every page: one address only.
      // Not /api (webhooks don't follow redirects) nor the files of open pages.
      {
        source: '/:path((?!api/|_next/).*)',
        has: [{ type: 'host', value: 'www.remo.ma' }],
        destination: 'https://remo.ma/:path',
        permanent: true,
      },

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

      // List of phone and laptop brands of the first version of the site → the
      // list of models the shop has cases for. /brand/{brand}… pages redirect
      // from their page.tsx (they need the catalogue: lib/catalog/legacy-brand.ts)
      { source: '/brand',                  destination: '/fr/compatibilite',      permanent: true },
      { source: '/:locale(fr|ar)/brand',   destination: '/:locale/compatibilite', permanent: true },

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

  // ── Unknown files at the root (/wp-login.php, /.env, /backup.zip…) ─────────
  // The middleware skips addresses with a dot, so app/[locale] took the name
  // for a language and stored one 404 page on disk per name tried by a scanner.
  // Two unknown segments match no page at all: one stored 404 for all of them.
  // "afterFiles": real files (robots.txt, sitemap.xml, logo.png) come first.
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [{ source: '/:file([^/]*\\.[^/]*)', destination: '/introuvable/fichier' }],
      fallback: [],
    };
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
