/**
 * Root layout — site-wide metadata only.
 *
 * <html>, <body>, the font and the global styles are in app/[locale]/layout.tsx
 * (and in app/not-found.tsx, outside the locale tree): <html lang> comes from
 * the URL segment. This file used to read the language with headers(), which
 * made every page of the site render again on each visit (Dec 2026).
 * Never call headers() or cookies() here: src/__tests__/static-pages.test.ts.
 */

import type { Metadata, Viewport } from 'next';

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
    // Title, description and image: filled by Next.js from openGraph, page by page
    card: 'summary_large_image',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#047857',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
