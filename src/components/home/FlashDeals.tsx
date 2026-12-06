/**
 * FlashDeals — current WooCommerce promotions.
 *
 * RSC. Only products whose regular price is really higher than the sale
 * price are shown. The old version counted down to midnight every day
 * ("LIMITÉ") although no promotion ended then: that fake urgency is gone.
 */

import ProductGridSection from './ProductGridSection';
import type { Product } from '@/types';

interface FlashDealsProps {
  products:   Product[];
  locale:     string;
  className?: string;
}

export default function FlashDeals({ products, locale, className }: FlashDealsProps) {
  const isRTL = locale === 'ar';
  const deals = products.filter(p => !!p.originalPrice && p.originalPrice > p.price);
  if (deals.length < 2) return null;

  return (
    <ProductGridSection
      locale={locale}
      title={isRTL ? 'العروض الحالية' : 'Promotions en cours'}
      sub={isRTL ? 'أسعار مخفّضة على مجموعة من منتجاتنا.' : 'Des prix réduits sur une sélection de produits.'}
      products={deals}
      href={`/${locale}/deals`}
      linkLabel={isRTL ? 'كل العروض' : 'Toutes les promos'}
      bg="warm"
      alwaysShowDiscount
      className={className}
    />
  );
}
