'use client';

/**
 * CategoryFiltersClient
 * ─────────────────────────────────────────────────────────────────────────────
 * Client-side orchestrator for the category page filter system.
 *
 * Responsibilities:
 *  1. Owns drawer open/close state
 *  2. Applies client-side brand + tag post-filtering (OR within tags)
 *  3. Computes FacetData (per-option counts) from the full product pool
 *  4. Computes FacetCompat (which options remain valid) from the full pool
 *  5. Threads facet data to FacetedFilterBar and FilterDrawer
 *  6. Manages client-side display pagination (perPage slicing)
 *  7. Passes filtered + paginated list to ProductGrid
 *
 * Architecture:
 *  - Server fetches up to 100 products with sort/price/sale applied (the pool)
 *  - This component applies brand + multi-tag OR filtering on that pool
 *  - Facet counts and compatibility are computed from the full 100-product pool
 */

import { useReducer, useCallback, useMemo, startTransition, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import FacetedFilterBar from './FacetedFilterBar';
import FilterDrawer     from './FilterDrawer';
import ProductGrid      from './ProductGrid';
import {
  applyClientFilters,
  parseFilterParams,
  computeFacetData,
  computeFacetCompat,
} from '@/lib/filters';
import type { FacetData, FacetCompat } from '@/lib/filters';
import type { Product } from '@/types';

interface CategoryFiltersClientProps {
  products:     Product[];
  isRTL:        boolean;
  locale:       string;
  perPage:      number;
  searchParams: string;
  /** Real number of products for the current server query (all pages),
   *  when known — shown instead of the size of the loaded page. */
  knownTotal?:  number;
}

export default function CategoryFiltersClient({
  products,
  isRTL,
  locale,
  perPage,
  searchParams,
  knownTotal,
}: CategoryFiltersClientProps) {
  const router   = useRouter();
  const pathname = usePathname();

  const [drawerOpen,   toggleDrawer]   = useReducer((o: boolean) => !o, false);
  const [displayPage,  setDisplayPage] = useState(1);

  const filters = useMemo(
    () => parseFilterParams(Object.fromEntries(new URLSearchParams(searchParams).entries())),
    [searchParams],
  );

  const filtered = useMemo(
    () => applyClientFilters(products, filters),
    [products, filters],
  );

  const facetData: FacetData = useMemo(
    () => computeFacetData(products),
    [products],
  );

  const facetCompat: FacetCompat = useMemo(
    () => computeFacetCompat(products, filters),
    [products, filters],
  );

  // Brand / tag filters run here on the loaded page only: then the count is
  // exact only when the page was not full.
  const clientFiltered  = Boolean(filters.brand) || filters.tags.length > 0;
  const displayedTotal  = filtered.length;
  const countLabel      = clientFiltered
    ? (products.length < perPage ? filtered.length : undefined)
    : knownTotal;
  const hasMore         = displayPage * perPage < displayedTotal;
  const visibleProducts = filtered.slice(0, displayPage * perPage);

  const loadMore = useCallback(() => setDisplayPage(p => p + 1), []);

  const handleDrawerApply = useCallback((newParams: string) => {
    setDisplayPage(1);
    startTransition(() => { router.push(`${pathname}?${newParams}`); });
  }, [router, pathname]);

  const handleFilterChange = useCallback(() => setDisplayPage(1), []);

  return (
    <>
      <FacetedFilterBar
        isRTL={isRTL}
        locale={locale}
        total={countLabel}
        facetData={facetData}
        facetCompat={facetCompat}
        onOpenDrawer={toggleDrawer}
        onFilterChange={handleFilterChange}
      />

      <FilterDrawer
        isOpen={drawerOpen}
        onClose={toggleDrawer}
        isRTL={isRTL}
        searchParams={searchParams}
        facetData={facetData}
        facetCompat={facetCompat}
        onApply={handleDrawerApply}
      />

      <div className="container-remo py-6">
        <ProductGrid
          products={visibleProducts}
          allProducts={filtered}
          isRTL={isRTL}
          locale={locale}
          total={displayedTotal}
          hasMore={hasMore}
          onLoadMore={loadMore}
          activeFilters={filters}
        />
      </div>
    </>
  );
}
