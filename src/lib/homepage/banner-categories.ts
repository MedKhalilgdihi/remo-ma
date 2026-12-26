/**
 * lib/homepage/banner-categories.ts
 * The two categories a `brand-banners` section shows. One rule for the drawing
 * (BrandBanners) and for the orchestrator, which drops the section when there
 * are not two of them with product photos.
 */

import { withProducts } from '@/lib/catalog/phone-brands';
import type { HomepageSection } from '@/config/homepage.config';
import type { Category, Product } from '@/types';

type BannerSection = Extract<HomepageSection, { type: 'brand-banners' }>;

interface BannerData {
  categories:       Category[];
  subcategoriesMap: Record<string, Category[]>;
  showcaseProducts: Record<string, Product[]>;
}

export function bannerCategories(section: BannerSection, data: BannerData): Category[] {
  const wanted = section.departments
    ? section.departments.flatMap(slug => data.categories.find(c => c.slug === slug) ?? [])
    : withProducts(data.subcategoriesMap[section.categorySlug ?? ''] ?? []).slice(section.offset ?? 0);
  return wanted
    .filter(cat => (data.showcaseProducts[cat.slug] ?? []).length > 0)
    .slice(0, 2);
}
