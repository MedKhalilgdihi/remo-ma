/**
 * SubcategoriesStrip — "Choose your phone": the sub-categories of a parent
 * category (by default the case categories under "Protection").
 *
 * Server part: prepares the tiles, SubcategoryTiles draws them (the page then
 * carries the markup once). Real data only: empty sub-categories are hidden, the biggest come
 * first, and every tile shows its real product count.
 *
 * Tile picture: the brand's one-colour logo (dark grey, light grey in dark
 * mode — components/ui/BrandLogo), recognised at a glance. A category with
 * no logo (Coques Tablette, Tecno…) keeps a real product photo, then a
 * phone icon. A line under the grid says the logos only show compatibility.
 */

import {
  phoneCategoryLabel,
  withProducts,
  modelsFr,
  productsAr,
} from '@/lib/catalog/phone-brands';
import { brandLogoImage } from '@/lib/catalog/brand-logos';
import SubcategoryTiles, { type PhoneTile } from './SubcategoryTiles';
import type { Category, Product } from '@/types';

interface SubcategoriesStripProps {
  locale:        string;
  titleFr:       string;
  titleAr:       string;
  subFr?:        string;
  subAr?:        string;
  subcategories: Category[];
  /** Real product photos per sub-category slug (tile without a brand logo) */
  productsBySlug?: Record<string, Product[]>;
  /** "Voir tout" target — the parent category page */
  href?:         string;
  /** Anchor id (the hero button links to #shop-by-phone) */
  id?:           string;
  className?:    string;
}

export default function SubcategoriesStrip({
  locale,
  titleFr,
  titleAr,
  subFr,
  subAr,
  subcategories,
  productsBySlug,
  href,
  id,
  className,
}: SubcategoriesStripProps) {
  const isRTL = locale === 'ar';
  const items = withProducts(subcategories).slice(0, 8);
  if (items.length === 0) return null;

  const tiles = items.map((cat): PhoneTile => {
    const label = phoneCategoryLabel(cat, locale);
    const count = cat.productCount ?? 0;
    return {
      slug:  cat.slug,
      name:  label.brand,
      count: `${label.kind} · ${isRTL ? productsAr(count) : modelsFr(count)}`,
      ...(label.logo
        ? { logo: brandLogoImage(label.logo) }
        : { photo: productsBySlug?.[cat.slug]?.find(p => !!p.images[0]?.url)?.images[0].url }),
    };
  });

  return (
    <SubcategoryTiles
      locale={locale}
      id={id}
      title={isRTL ? titleAr : titleFr}
      sub={isRTL ? (subAr ?? subFr) : (subFr ?? subAr)}
      href={href}
      tiles={tiles}
      className={className}
    />
  );
}
