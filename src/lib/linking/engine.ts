/**
 * lib/linking/engine.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Semantic Internal Linking Engine — Phase 7.
 *
 * Generates contextually relevant internal links for any product or category.
 * Used to inject "anchor text → target URL" pairs into:
 *   - ProductTabs description (via DescriptionLinker component)
 *   - Category page header (related guide links)
 *   - SectionHeader "Voir aussi" chips
 *
 * Architecture:
 *   Pure synchronous functions — zero I/O, safe in Server Components.
 *   Reads from EntityGraph + eeat/guides + compatibility/resolver.
 *
 * Link types generated:
 *   guide         — "/fr/guide/[slug]" buying guide for this category/brand
 *   compatibility — "/fr/compatibilite/[deviceSlug]" device landing page
 *   category      — "/fr/category/[slug]" related accessory category
 *   brand         — "/fr/brand/[slug]" brand page
 *
 * Usage:
 *   const links = getProductInternalLinks(product, 'fr');
 *   // → [{ type, anchorFr, anchorAr, href, hrefAr, priority }]
 *
 *   const links = getCategoryInternalLinks(categorySlug, locale);
 */

import type { Product } from '@/types';
import { getAllGuides }  from '@/lib/eeat/guides';
import {
  DEVICE_ENTITIES,
  ECOSYSTEMS,
  inferDeviceFromProduct,
} from '@/lib/knowledge/EntityGraph';

// ── Types ─────────────────────────────────────────────────────────────────────

export type LinkType = 'guide' | 'compatibility' | 'category' | 'brand' | 'collection';

export interface InternalLink {
  type:      LinkType;
  anchorFr:  string;
  anchorAr:  string;
  href:      string;   // fr-locale path
  hrefAr:    string;   // ar-locale path
  priority:  'high' | 'medium' | 'low';
  /** Optional context for rendering (e.g., guide title, icon) */
  meta?: {
    icon?: string;
    subtitleFr?: string;
    subtitleAr?: string;
  };
}

// ── Guide index (built once) ──────────────────────────────────────────────────

let _guideCache: ReturnType<typeof getAllGuides> | null = null;
function getGuides() {
  if (!_guideCache) _guideCache = getAllGuides();
  return _guideCache;
}

// ── Category → related categories map ────────────────────────────────────────

const RELATED_CATEGORIES: Record<string, string[]> = {
  coque:           ['verres-trempes', 'chargeurs', 'cables'],
  'verres-trempes': ['coques', 'cables'],
  chargeur:        ['cables', 'batteries-externes'],
  ecouteur:        ['chargeurs', 'cables'],
  montre:          ['bracelet-connecte', 'chargeurs'],
  gaming:          ['manettes', 'ventilateurs', 'batteries-externes'],
  batterie:        ['cables', 'chargeurs'],
  cable:           ['chargeurs', 'batteries-externes'],
  support:         ['chargeurs', 'cables'],
};

function findRelatedCategorySlugs(categorySlug: string): string[] {
  const s = categorySlug.toLowerCase();
  for (const [key, related] of Object.entries(RELATED_CATEGORIES)) {
    if (s.includes(key)) return related;
  }
  return [];
}

// ── Product internal links ────────────────────────────────────────────────────

/**
 * Generate internal links for a product detail page.
 * Returns max 6 links ordered by priority.
 */
export function getProductInternalLinks(
  product: Product,
  locale: string = 'fr',
): InternalLink[] {
  const links: InternalLink[] = [];
  const guides = getGuides();

  // Derive brand slug first — used in multiple link types below
  const brandSlug = product.brand?.toLowerCase().replace(/\s+/g, '-') ?? '';

  // 1. Compatibility page link — if product is an accessory for a known device
  const productNameFr = (product as unknown as { name: { fr: string; ar: string } }).name?.fr ?? "";
  const inferredDevice = inferDeviceFromProduct(productNameFr, brandSlug || undefined);
  if (inferredDevice) {
    links.push({
      type:     'compatibility',
      anchorFr: `Guide ${inferredDevice.nameFr}`,
      anchorAr: `دليل ${inferredDevice.nameAr}`,
      href:     `/fr/compatibilite/${inferredDevice.id}`,
      hrefAr:   `/ar/compatibilite/${inferredDevice.id}`,
      priority: 'high',
      meta: { icon: '📱' },
    });
  }

  // 2. Brand ecosystem link
  if (brandSlug) {
    const eco = ECOSYSTEMS.find(e => e.brandSlug === brandSlug);
    if (eco) {
      links.push({
        type:     'brand',
        anchorFr: `Tous les accessoires ${product.brand}`,
        anchorAr: `جميع إكسسوارات ${product.brand}`,
        href:     `/fr/brand/${brandSlug}`,
        hrefAr:   `/ar/brand/${brandSlug}`,
        priority: 'high',
        meta: { subtitleFr: eco.taglineFr, subtitleAr: eco.taglineAr },
      });
    }
  }

  // 3. Buying guide for this category
  const catSlug = product.category?.slug ?? '';
  if (catSlug) {
    const matchedGuide = guides.find(g =>
      g.category === catSlug || catSlug.includes(g.slug.split('-').pop() ?? '')
    );
    if (matchedGuide) {
      links.push({
        type:     'guide',
        anchorFr: matchedGuide.title.fr,
        anchorAr: matchedGuide.title.ar,
        href:     `/fr/guide/${matchedGuide.slug}`,
        hrefAr:   `/ar/guide/${matchedGuide.slug}`,
        priority: 'high',
        meta: {
          icon:       matchedGuide.image ?? '📖',
          subtitleFr: matchedGuide.intro?.fr?.slice(0, 80) ?? '',
          subtitleAr: matchedGuide.intro?.ar?.slice(0, 80) ?? '',
        },
      });
    }
  }

  // 4. Related accessory categories
  const relatedCats = findRelatedCategorySlugs(catSlug);
  for (const relSlug of relatedCats.slice(0, 2)) {
    links.push({
      type:     'category',
      anchorFr: relSlug.replace(/-/g, ' '),
      anchorAr: relSlug.replace(/-/g, ' '),
      href:     `/fr/category/${relSlug}${brandSlug ? `?brand=${brandSlug}` : ''}`,
      hrefAr:   `/ar/category/${relSlug}${brandSlug ? `?brand=${brandSlug}` : ''}`,
      priority: 'medium',
    });
  }

  // 5. All devices in the brand family → compatibility hub
  if (brandSlug) {
    const brandDevices = DEVICE_ENTITIES.filter(d => d.brandSlug === brandSlug).slice(0, 2);
    for (const d of brandDevices) {
      if (!inferredDevice || d.id !== inferredDevice.id) {
        links.push({
          type:     'compatibility',
          anchorFr: `Accessoires ${d.nameFr}`,
          anchorAr: `إكسسوارات ${d.nameAr}`,
          href:     `/fr/compatibilite/${d.id}`,
          hrefAr:   `/ar/compatibilite/${d.id}`,
          priority: 'low',
          meta: { icon: '📱' },
        });
      }
    }
  }

  // Sort and limit
  const order: Record<InternalLink['priority'], number> = { high: 0, medium: 1, low: 2 };
  return links
    .sort((a, b) => order[a.priority] - order[b.priority])
    .slice(0, 6);
}

// ── Category internal links ───────────────────────────────────────────────────

/**
 * Generate internal links for a category listing page.
 * Surfaces related guides + compatibility pages for the top brand.
 */
export function getCategoryInternalLinks(
  categorySlug: string,
  brandSlug?: string,
  locale: string = 'fr',
): InternalLink[] {
  void locale;
  const links: InternalLink[] = [];
  const guides = getGuides();

  // 1. Matching buying guides for this category
  const catGuides = guides.filter(g =>
    g.category === categorySlug ||
    categorySlug.includes(g.slug.split('-').slice(-1)[0] ?? '')
  ).slice(0, 2);

  for (const g of catGuides) {
    links.push({
      type:     'guide',
      anchorFr: g.title.fr,
      anchorAr: g.title.ar,
      href:     `/fr/guide/${g.slug}`,
      hrefAr:   `/ar/guide/${g.slug}`,
      priority: 'high',
      meta: { icon: '📖' },
    });
  }

  // 2. Compatibility pages for this brand's top devices
  if (brandSlug) {
    const brandDevices = DEVICE_ENTITIES
      .filter(d => d.brandSlug === brandSlug)
      .slice(0, 3);

    for (const d of brandDevices) {
      links.push({
        type:     'compatibility',
        anchorFr: `${d.nameFr}`,
        anchorAr: `${d.nameAr}`,
        href:     `/fr/compatibilite/${d.id}`,
        hrefAr:   `/ar/compatibilite/${d.id}`,
        priority: 'medium',
        meta: { icon: '📱' },
      });
    }
  }

  // 3. Related categories
  const relatedCats = findRelatedCategorySlugs(categorySlug);
  for (const relSlug of relatedCats.slice(0, 2)) {
    links.push({
      type:     'category',
      anchorFr: relSlug.replace(/-/g, ' '),
      anchorAr: relSlug.replace(/-/g, ' '),
      href:     `/fr/category/${relSlug}`,
      hrefAr:   `/ar/category/${relSlug}`,
      priority: 'low',
    });
  }

  const order: Record<InternalLink['priority'], number> = { high: 0, medium: 1, low: 2 };
  return links
    .sort((a, b) => order[a.priority] - order[b.priority])
    .slice(0, 8);
}
