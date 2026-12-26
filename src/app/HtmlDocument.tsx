/**
 * HtmlDocument — <html>, <head> tags and <body> of every page.
 *
 * Used by app/[locale]/layout.tsx (all pages, language from the URL) and by
 * app/not-found.tsx (404 outside the locale tree). lang and dir are in the
 * server HTML: crawlers and AI agents that do not run JavaScript saw <html>
 * with no lang, so /ar pages did not declare Arabic / RTL.
 */

import localFont from 'next/font/local';
import type { Locale } from '@/i18n/config';
import './globals.css';

/**
 * Inter, Latin letters only (French included: é è ç ô œ). One 48 KB file for
 * all weights, served from our own build:
 *  - next/font/google also preloaded the "latin-ext" file (85 KB of Polish,
 *    Vietnamese… letters nobody reads here) on every page, before the photos;
 *  - the build no longer depends on what Google Fonts answers that day.
 * Arabic uses the phone's own font (Geeza Pro / Noto Sans Arabic) on purpose.
 * Weights 400/600/700/900 only: 500 and 800 fall back to them, as designed.
 */
const inter = localFont({
  src: [
    { path: '../fonts/inter-latin.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/inter-latin.woff2', weight: '600', style: 'normal' },
    { path: '../fonts/inter-latin.woff2', weight: '700', style: 'normal' },
    { path: '../fonts/inter-latin.woff2', weight: '900', style: 'normal' },
  ],
  variable: '--font-inter',
  display:  'swap',
  preload:  true,
  fallback: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
});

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

export default function HtmlDocument({ locale, children }: { locale: Locale; children: React.ReactNode }) {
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
