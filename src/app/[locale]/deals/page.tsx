import { Suspense } from 'react';
import { getLocale }   from 'next-intl/server';
import { getProducts } from '@/lib/woocommerce.server';
import DealsClient     from './DealsClient';
import { toCardProducts } from '@/lib/product/card';

export const revalidate = 300; // refresh every 5 min

export async function generateMetadata() {
  const locale = await getLocale();
  const isAr   = locale === 'ar';
  return {
    title:       { absolute: isAr ? 'العروض الحصرية — ريمو.ما' : 'Offres & Promotions — Remo.ma' },
    description: isAr
      ? 'أفضل العروض والتخفيضات على المنتجات المختارة'
      : 'Découvrez nos meilleures offres et promotions du moment',
    // Was missing: ?sort=… variants were separate pages for Google, and the
    // two languages were not linked to each other
    alternates: {
      canonical: `https://remo.ma/${isAr ? 'ar' : 'fr'}/deals`,
      languages: { fr: '/fr/deals', ar: '/ar/deals', 'x-default': '/fr/deals' },
    },
  };
}

export default async function DealsPage() {
  // Fetch products with sale price (on_sale=true via WooCommerce).
  // This page is prerendered during `next build`: if the API is unreachable
  // then, render it empty rather than failing the build — ISR refills it
  // within 5 minutes.
  const products = await getProducts({ on_sale: true, per_page: 48 }).catch(() => []);

  return (
    <Suspense>
      <DealsClient products={toCardProducts(products)} />
    </Suspense>
  );
}
