import { Suspense } from 'react';
import { getProducts } from '@/lib/woocommerce.server';
import DealsClient     from './DealsClient';
import { toCardProducts } from '@/lib/product/card';
import { shareMetadata } from '@/lib/seo/share-metadata';

export const revalidate = 300; // refresh every 5 min

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isAr   = locale === 'ar';
  const title = isAr ? 'العروض الحصرية — ريمو.ما' : 'Offres & Promotions — Remo.ma';
  const description = isAr
    ? 'أفضل العروض والتخفيضات على المنتجات المختارة'
    : 'Découvrez nos meilleures offres et promotions du moment';

  return {
    title: { absolute: title },
    description,
    // Was missing: ?sort=… variants were separate pages for Google, and the
    // two languages were not linked to each other
    alternates: {
      canonical: `https://remo.ma/${isAr ? 'ar' : 'fr'}/deals`,
      languages: { fr: '/fr/deals', ar: '/ar/deals', 'x-default': '/fr/deals' },
    },
    ...shareMetadata({ locale, path: '/deals', title, description, image: 'own' }),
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
