/**
 * lib/linking/catalog.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * "Voir aussi" links built from the REAL WooCommerce categories.
 *
 * The older engine (engine.ts) linked every case to /category/verres-trempes
 * and /category/chargeurs — categories that do not exist, so ~650 product
 * pages pointed Google at "Catégorie introuvable" pages. Here every link
 * targets a category that exists and holds products.
 */

import type { Category, Product } from '@/types';
import type { InternalLink } from './engine';
import { phoneCategoryLabel } from '@/lib/catalog/phone-brands';

function hasProducts(cat: Category | undefined): cat is Category {
  return !!cat && (cat.productCount ?? 0) > 0;
}

function categoryLink(cat: Category, priority: InternalLink['priority']): InternalLink {
  const fr    = phoneCategoryLabel(cat, 'fr').title;
  const ar    = phoneCategoryLabel(cat, 'ar').title;
  const count = cat.productCount ?? 0;
  return {
    type:     'category',
    anchorFr: count > 1 ? `${fr} (${count})` : fr,
    anchorAr: count > 1 ? `${ar} (${count})` : ar,
    href:     `/fr/category/${cat.slug}`,
    hrefAr:   `/ar/category/${cat.slug}`,
    priority,
  };
}

/**
 * Product page links: its own category, the other category of the same
 * phone brand (Coques iPhone ↔ Pochette iPhone), the parent (Protection)
 * and the delivery page. Max 5.
 */
export function getProductCatalogLinks(product: Product, categories: readonly Category[]): InternalLink[] {
  const bySlug = new Map(categories.map(c => [c.slug, c]));
  const byId   = new Map(categories.map(c => [c.id, c]));
  const own    = product.category ? bySlug.get(product.category.slug) : undefined;
  const links: InternalLink[] = [];

  if (hasProducts(own)) {
    links.push(categoryLink(own, 'high'));

    const ownLabel = phoneCategoryLabel(own, 'fr');
    if (ownLabel.isPhoneBrand) {
      for (const cat of categories) {
        if (cat.id === own.id || !hasProducts(cat)) continue;
        const label = phoneCategoryLabel(cat, 'fr');
        if (label.isPhoneBrand && label.brand === ownLabel.brand) links.push(categoryLink(cat, 'high'));
      }
    }

    const parent = own.parentId ? byId.get(own.parentId) : undefined;
    if (hasProducts(parent)) links.push(categoryLink(parent, 'medium'));
  }

  links.push({
    type:     'guide',
    anchorFr: 'Livraison et frais par ville',
    anchorAr: 'التوصيل والرسوم حسب المدينة',
    href:     '/fr/livraison',
    hrefAr:   '/ar/livraison',
    priority: 'low',
  });

  return links.slice(0, 5);
}

/**
 * Category page: the other categories under the same parent that hold
 * products ("Autres marques"), biggest first.
 */
export function getSiblingCategories(category: Category, categories: readonly Category[]): Category[] {
  if (!category.parentId) return [];
  return categories
    .filter(c => c.parentId === category.parentId && c.id !== category.id && hasProducts(c))
    .sort((a, b) => (b.productCount ?? 0) - (a.productCount ?? 0));
}
