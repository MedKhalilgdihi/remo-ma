/**
 * CommerceUniverses — « Tous les rayons »: one tile per department (top-level
 * category that holds products), the biggest first.
 *
 * Server part: names, real counts and one product photo each; DepartmentTiles
 * draws them (the page then carries the markup once). The hero, the offer box
 * and the cart link here with #rayons.
 *
 * Photo: the category's own image in WooCommerce when it has one, else a best
 * seller of the department. A product filed in two departments (a gaming
 * mouse) is shown once.
 */

import { productsAr, productsFr } from '@/lib/catalog/phone-brands';
import DepartmentTiles, { type DepartmentTile } from './DepartmentTiles';
import type { Category, Product } from '@/types';

interface CommerceUniversesProps {
  locale:         string;
  /** Departments, biggest first */
  categories:     Category[];
  /** Best sellers with a photo, per department slug */
  productsBySlug: Record<string, Product[]>;
  /** Anchor: /{locale}#rayons */
  id?:            string;
}

export default function CommerceUniverses({ locale, categories, productsBySlug, id }: CommerceUniversesProps) {
  const isAr = locale === 'ar';
  const used = new Set<string>();

  const tiles = categories.map((cat): DepartmentTile => {
    const count  = cat.productCount ?? 0;
    const photos = [cat.imageUrl, ...(productsBySlug[cat.slug] ?? []).map(p => p.images[0]?.url)].filter(Boolean) as string[];
    const photo  = photos.find(url => !used.has(url)) ?? photos[0];
    if (photo) used.add(photo);
    return {
      slug:  cat.slug,
      name:  isAr ? cat.name.ar : cat.name.fr,
      count: isAr ? productsAr(count) : productsFr(count),
      photo,
    };
  });

  return <DepartmentTiles locale={locale} id={id} tiles={tiles} />;
}
