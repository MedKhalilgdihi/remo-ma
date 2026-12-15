import type { Metadata, Viewport } from 'next';
import { headers } from 'next/headers';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  // latin-ext covers French diacritics (é è ç ô û) — critical for Remo.ma copy
  // Arabic falls back to system font stack (Geeza Pro / Noto Sans Arabic) — intentional
  subsets: ['latin', 'latin-ext'],
  variable: '--font-inter',
  display: 'swap',
  // Only load weights actually used in the design system.
  // 400=body, 600=semibold labels, 700=bold headings, 900=hero/section titles.
  // Removed 500+800 — saves ~40KB font payload.
  weight: ['400', '600', '700', '900'],
  preload: true,
  fallback: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
});

export const metadata: Metadata = {
  title: {
    default: 'Remo.ma — Coques, pochettes et accessoires smartphone au Maroc',
    template: '%s | Remo.ma',
  },
  description:
    'Coques et pochettes pour iPhone, Samsung, Xiaomi, Honor, Oppo et autres smartphones. Livraison partout au Maroc, paiement à la livraison.',
  keywords: ['coque telephone maroc', 'pochette telephone maroc', 'coque iphone maroc', 'coque samsung maroc', 'remo.ma'],
  metadataBase: new URL('https://remo.ma'),
  openGraph: {
    type: 'website',
    locale: 'fr_MA',
    alternateLocale: 'ar_MA',
    siteName: 'Remo.ma',
    url: 'https://remo.ma',
    title: 'Remo.ma — Coques et pochettes smartphone au Maroc',
    description: 'Coques et pochettes pour iPhone, Samsung, Xiaomi et autres smartphones. Livraison partout au Maroc, paiement à la livraison.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Remo.ma',
    description: 'Coques et pochettes smartphone — livraison partout au Maroc, paiement à la livraison.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

// ── Google — public identifiers (not secrets) ───────────────────────────────
// Rendered as plain tags in <head> (not through the Metadata API): metadata
// can be streamed into <body> for some user agents, and both Google
// verifiers require these tags in <head>.
/** Google Search Console ownership — "Balise HTML" method */
const GOOGLE_SITE_VERIFICATION = 'HRIyC0fe5PWvGYi9Ak-R4LCwV0FHVyWdlkeAL1yGlLA';
// Google AdSense removed on 2026-12-13 (owner's decision): ~400 KiB of
// third-party JS on every page, and ads could show competing shops.
// public/ads.txt is kept so the publisher account stays valid if ads return.

/** Applies the saved theme (ThemeToggle) before the first paint — no white flash.
 *  Light is the default; dark only when the visitor chose it. */
const THEME_SCRIPT =
  "(function(){try{if(localStorage.getItem('remo-theme')==='dark'){var r=document.documentElement;r.classList.add('dark');r.style.colorScheme='dark';}}catch(e){}})();";

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#047857',
};

/**
 * Locale of the request, from the header the next-intl middleware sets for
 * every /fr and /ar page. Routes outside the locale tree (root not-found)
 * fall back to French, the default locale.
 */
async function requestLocale(): Promise<'fr' | 'ar'> {
  const h = await headers();
  return h.get('x-next-intl-locale') === 'ar' ? 'ar' : 'fr';
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // lang and dir are in the server HTML (Dec 2026): crawlers and AI agents
  // that do not run JavaScript saw <html> with no lang, so /ar pages did not
  // declare Arabic / RTL. [locale]/layout.tsx still updates them on the
  // client after a language switch.
  const locale = await requestLocale();
  return (
    <html
      lang={locale}
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
      className={`${inter.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <meta name="google-site-verification" content={GOOGLE_SITE_VERIFICATION} />
      </head>
      {/* Page background follows the theme (--color-bg: white / near-black) */}
      <body className="min-h-full flex flex-col bg-[var(--color-bg)]">
        {children}
      </body>
    </html>
  );
}
