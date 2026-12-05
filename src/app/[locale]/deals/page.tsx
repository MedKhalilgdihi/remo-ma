import { Suspense } from 'react';
import { getLocale }   from 'next-intl/server';
import { getProducts } from '@/lib/woocommerce.server';
import DealsClient     from './DealsClient';

export const revalidate = 300; // refresh every 5 min

export async function generateMetadata() {
  const locale = await getLocale();
  const isAr   = locale === 'ar';
  return {
    title:       isAr ? 'العروض الحصرية — ريمو.ما' : 'Offres & Promotions — Remo.ma',
    description: isAr
      ? 'أفضل العروض والتخفيضات على المنتجات المختارة'
      : 'Découvrez nos meilleures offres et promotions du moment',
  };
}

export default async function DealsPage() {
  // Fetch products with sale price (on_sale=true via WooCommerce)
  const products = await getProducts({ on_sale: true, per_page: 48 });

  return (
    <Suspense>
      <DealsClient products={products} />
    </Suspense>
  );
}
