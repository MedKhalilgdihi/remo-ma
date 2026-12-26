/**
 * BrandBanners — two large photo banners for phone sub-categories
 * (e.g. "Pochettes Xiaomi", "Pochettes Honor").
 *
 * Server part: picks the categories, BrandBannerPair draws them (the page then
 * carries the markup once). Real data only: real product photos, real product
 * count, the category's own name. The hero slides show the two biggest
 * sub-categories; these banners start at `offset` to show the next ones.
 */

import { modelsFr, phoneCategoryLabel, productsAr, withProducts } from '@/lib/catalog/phone-brands';
import BrandBannerPair, { type BrandBanner } from './BrandBannerPair';
import type { Category, Product } from '@/types';

interface BrandBannersProps {
  locale:         string;
  subcategories:  Category[];
  productsBySlug: Record<string, Product[]>;
  offset?:        number;
}

export default function BrandBanners({ locale, subcategories, productsBySlug, offset = 0 }: BrandBannersProps) {
  const picks = withProducts(subcategories)
    .slice(offset)
    .filter(cat => (productsBySlug[cat.slug] ?? []).length > 0)
    .slice(0, 2);
  if (picks.length < 2) return null;

  const banners = picks.map((cat): BrandBanner => {
    const count = cat.productCount ?? 0;
    return {
      slug:   cat.slug,
      title:  phoneCategoryLabel(cat, locale).title,
      count:  locale === 'ar' ? productsAr(count) : modelsFr(count),
      photos: (productsBySlug[cat.slug] ?? []).flatMap(p => p.images[0]?.url || []).slice(0, 3),
    };
  });
  return <BrandBannerPair locale={locale} banners={banners} />;
}
