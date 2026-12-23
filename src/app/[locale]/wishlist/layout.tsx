/**
 * Metadata of /[locale]/wishlist (the page itself is a client component and
 * cannot export any). The list lives in the visitor's browser: for Google the
 * page is always empty. It was indexed with the homepage's title ("Remo.ma —
 * Smartphones, coques & accessoires tech au Maroc", seen Dec 2026), next to
 * the homepage in the results.
 */

import type { Metadata } from 'next';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    // The root layout template appends " | Remo.ma"
    title:  locale === 'ar' ? 'المفضلة' : 'Mes favoris',
    robots: { index: false, follow: true },
  };
}

export default function WishlistLayout({ children }: { children: React.ReactNode }) {
  return children;
}
