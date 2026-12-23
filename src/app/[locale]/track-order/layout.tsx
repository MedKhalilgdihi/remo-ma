/**
 * Metadata of /[locale]/track-order (the page itself is a client component
 * and cannot export any). It had the homepage's title and description, so
 * Google saw two pages with the same name.
 */

import type { Metadata } from 'next';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === 'ar';
  return {
    // The root layout template appends " | Remo.ma"
    title:       isAr ? 'تتبع طلبك' : 'Suivi de commande',
    description: isAr
      ? 'تابع حالة طلبك في ريمو.ما برقم الطلب ورقم الهاتف المستعمل عند الشراء.'
      : 'Suivez votre commande Remo.ma avec son numéro et le téléphone indiqué lors de l’achat.',
    alternates: {
      canonical: `https://remo.ma/${isAr ? 'ar' : 'fr'}/track-order`,
      languages: { fr: '/fr/track-order', ar: '/ar/track-order', 'x-default': '/fr/track-order' },
    },
  };
}

export default function TrackOrderLayout({ children }: { children: React.ReactNode }) {
  return children;
}
