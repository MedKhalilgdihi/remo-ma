/**
 * BrandBanners — two large photo banners: phone brands ("Coques Xiaomi",
 * "Coques iPhone") or departments ("Audio", "Supports et trépieds").
 *
 * Server part: texts and photos, BrandBannerPair draws them (the page then
 * carries the markup once). Real data only: real product photos, real product
 * count, the category's own name. Which two: lib/homepage/banner-categories.ts.
 */

import { modelsFr, phoneCategoryLabel, productsAr, productsFr } from '@/lib/catalog/phone-brands';
import BrandBannerPair, { type BrandBanner } from './BrandBannerPair';
import type { Category, Product } from '@/types';

interface BrandBannersProps {
  locale:         string;
  /** The two categories to show */
  categories:     Category[];
  productsBySlug: Record<string, Product[]>;
}

export default function BrandBanners({ locale, categories, productsBySlug }: BrandBannersProps) {
  if (categories.length < 2) return null;

  const banners = categories.map((cat): BrandBanner => {
    const count = cat.productCount ?? 0;
    const label = phoneCategoryLabel(cat, locale);
    return {
      slug:   cat.slug,
      title:  label.title,
      count:  locale === 'ar' ? productsAr(count) : label.isPhoneBrand ? modelsFr(count) : productsFr(count),
      photos: (productsBySlug[cat.slug] ?? []).flatMap(p => p.images[0]?.url || []).slice(0, 3),
    };
  });
  return <BrandBannerPair locale={locale} banners={banners} />;
}
