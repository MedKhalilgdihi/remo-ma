/**
 * REMO.MA -- Taxonomy <-> WooCommerce Bridge
 *
 * Maps resolved taxonomy entities to WooCommerce product search queries.
 * Enables brand/series/device pages to display real products from the store.
 *
 * Strategy:
 * - Device page:  search by exact device name + brand aliases -> filtered products
 * - Series page:  search by series name + brand -> broader product set
 * - Brand page:   search by brand name -> all brand products
 *
 * Caching: handled at the page level via export const revalidate = 3600.
 */

import type { ResolvedEntity, TaxonomyDevice } from './types';
import { searchProducts } from '@/lib/woocommerce.server';
import type { Product } from '@/types';

// ---- Config ------------------------------------------------------------------

const DEFAULT_PER_PAGE = 12;

// ---- Main entry point --------------------------------------------------------

export interface TaxonomyProducts {
  products:   Product[];
  totalFound: number;
  query:      string;
}

/**
 * Fetch WooCommerce products for a resolved taxonomy entity.
 * Returns products relevant to the brand/series/device.
 */
export async function fetchProductsForEntity(
  entity: ResolvedEntity,
  options: {
    perPage?: number;
    page?:    number;
  } = {},
): Promise<TaxonomyProducts> {
  const perPage = options.perPage ?? DEFAULT_PER_PAGE;

  switch (entity.type) {

    // Device page
    case 'device': {
      const device = entity.device!;
      const query = `${entity.brand.name} ${device.name}`;
      const products = await searchProductsByDevice(device, entity.brand.name, perPage);
      return { products, totalFound: products.length, query };
    }

    // Series page
    case 'series': {
      const series = entity.series!;
      const query  = `${entity.brand.name} ${series.name}`;
      const products = await searchProducts(query, { per_page: perPage }).catch(() => []);
      return { products, totalFound: products.length, query };
    }

    // Brand page
    case 'brand': {
      const query    = entity.brand.name;
      const products = await searchProducts(query, { per_page: perPage }).catch(() => []);
      return { products, totalFound: products.length, query };
    }
  }
}

// ---- Device-specific search --------------------------------------------------

/**
 * For a device, try multiple query strategies in order until we get results.
 * Strategy 1: exact official name search
 * Strategy 2: primary alias search
 * Strategy 3: brand + slug search
 */
async function searchProductsByDevice(
  device:    TaxonomyDevice,
  brandName: string,
  perPage:   number,
): Promise<Product[]> {
  const strategies = [
    // 1. Official name: "Samsung Galaxy S25 Ultra"
    `${brandName} ${device.name}`,
    // 2. Device name only: "Galaxy S25 Ultra"
    device.name,
    // 3. First alias (usually the most common variant)
    device.aliases[0] ? `${brandName} ${device.aliases[0]}` : '',
    // 4. Brand + slug
    `${brandName} ${device.slug.replace(/-/g, ' ')}`,
  ].filter(Boolean);

  for (const query of strategies) {
    const results = await searchProducts(query, { per_page: perPage }).catch(() => []);
    if (results.length > 0) return results;
  }

  return [];
}

// ---- Related products --------------------------------------------------------

/**
 * Fetch products from the same series but excluding the current device.
 * Used in "You might also like" sections on device pages.
 */
export async function fetchRelatedSeriesProducts(
  entity: ResolvedEntity,
  excludeDeviceId?: string,
): Promise<Product[]> {
  if (!entity.series) return [];

  const query    = `${entity.brand.name} ${entity.series.name}`;
  const products = await searchProducts(query, { per_page: 8 }).catch(() => []);

  // Exclude the current device if specified
  if (excludeDeviceId) {
    return products.filter(p =>
      !p.name.fr.toLowerCase().includes(excludeDeviceId.toLowerCase()),
    );
  }

  return products;
}

// ---- Best sellers per brand --------------------------------------------------

/**
 * Fetch best-selling products for a brand (for brand overview page).
 */
export async function fetchBrandBestSellers(
  brandName: string,
  limit = 8,
): Promise<Product[]> {
  return searchProducts(brandName, { per_page: limit }).catch(() => []);
}

// ---- Multi-device comparison data --------------------------------------------

/**
 * Fetch products for multiple devices (for series comparison tables).
 * Returns a map of deviceId -> products.
 */
export async function fetchSeriesComparisonData(
  entity: ResolvedEntity,
): Promise<Record<string, Product[]>> {
  if (!entity.series) return {};

  const results: Record<string, Product[]> = {};
  const devices = entity.series.devices.filter(d => d.active !== false);

  await Promise.all(
    devices.map(async (device) => {
      const products = await searchProductsByDevice(device, entity.brand.name, 4);
      if (products.length > 0) {
        results[device.id] = products;
      }
    }),
  );

  return results;
}

// ---- Taxonomy-aware product title parser ------------------------------------

/**
 * Given a WooCommerce product name, try to resolve it to a taxonomy entity.
 * Useful for enriching product pages with taxonomy data.
 */
export { resolve as resolveProductTitle } from './engine/resolver';

// ---- Search query builder ---------------------------------------------------

/**
 * Build an optimized WooCommerce search query from a taxonomy entity.
 */
export function buildSearchQuery(entity: ResolvedEntity): string {
  switch (entity.type) {
    case 'device':
      return `${entity.brand.name} ${entity.device!.name}`;
    case 'series':
      return `${entity.brand.name} ${entity.series!.name}`;
    case 'brand':
      return entity.brand.name;
  }
}

/**
 * Build a search URL that links to the /search page with the taxonomy query.
 */
export function buildTaxonomySearchUrl(entity: ResolvedEntity, locale: string): string {
  const query = encodeURIComponent(buildSearchQuery(entity));
  return `/${locale}/search?q=${query}`;
}

// ---- WooCommerce category -> taxonomy mapping --------------------------------

/**
 * For a WooCommerce category page, check if it maps to a taxonomy brand.
 */
export function getCategoryTaxonomyUrl(
  categorySlug: string,
  locale: string,
): string | null {
  const brands = ['samsung', 'apple', 'xiaomi', 'huawei', 'oppo', 'realme',
    'honor', 'infinix', 'tecno', 'dell', 'hp', 'lenovo'];

  const normalized = categorySlug.toLowerCase().replace(/-/g, '');
  for (const brand of brands) {
    if (normalized.includes(brand)) {
      return `/${locale}/brand/${brand}`;
    }
  }
  return null;
}
