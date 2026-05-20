import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  // latin-ext covers French diacritics (é è ç ô û) — critical for Remo.ma copy
  // Arabic falls back to system font stack (Geeza Pro / Noto Sans Arabic) — intentional
  subsets: ['latin', 'latin-ext'],
  variable: '--font-inter',
  display: 'swap',
  // Preload only the weights actually used in the design system
  weight: ['400', '500', '600', '700', '800', '900'],
  preload: true,
  fallback: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
});

export const metadata: Metadata = {
  title: {
    default: 'Remo.ma — Votre boutique en ligne marocaine',
    template: '%s | Remo.ma',
  },
  description:
    'Remo.ma, votre boutique en ligne de confiance au Maroc. Électronique, mode, maison, beauté et plus — livraison rapide partout au Maroc.',
  keywords: ['e-commerce maroc', 'boutique en ligne maroc', 'livraison maroc', 'remo.ma'],
  metadataBase: new URL('https://remo.ma'),
  openGraph: {
    type: 'website',
    locale: 'fr_MA',
    alternateLocale: 'ar_MA',
    siteName: 'Remo.ma',
    url: 'https://remo.ma',
    title: 'Remo.ma — Votre boutique en ligne marocaine',
    description: 'Des milliers de produits, livrés rapidement partout au Maroc.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Remo.ma',
    description: 'Votre boutique en ligne marocaine',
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
  themeColor: '#E63946',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${inter.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-[var(--color-surface-muted)]">
        {children}
      </body>
    </html>
  );
}
