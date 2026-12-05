/**
 * lib/performance — Remo.ma Performance Layer
 *
 * Server-side:
 *   import { cachedBestSellers, TAGS } from '@/lib/performance/cache';
 *
 * Client-side:
 *   import { useProductPrefetch, useCheckoutPrefetch } from '@/lib/performance/prefetch';
 *
 * Hooks:
 *   import { useNetworkQuality } from '@/hooks/useNetworkQuality';
 */

// Server exports (cache layer)
export {
  TAGS,
  cachedBestSellers,
  cachedNewArrivals,
  cachedOnSale,
  cachedFeatured,
  cachedProductsByCategory,
  cachedProductsByTag,
  cachedCategories,
  cachedCategoryBySlug,
  cachedSubcategories,
  cachedAllProductSlugs,
  cachedAllCategorySlugs,
} from './cache';

// Client exports (prefetch hooks)
export {
  useProductPrefetch,
  useCheckoutPrefetch,
  prefetchCategory,
  getPrefetchHref,
} from './prefetch';
