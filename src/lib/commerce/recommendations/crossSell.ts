/**
 * crossSell.ts — Cross-sell recommendation engine.
 * ─────────────────────────────────────────────────────────────────────────────
 * Recommends products that complement items already in the cart.
 *
 * Strategy:
 *  - Enrich user signals with cart items (strong intent signal)
 *  - Score the pool against enriched signals
 *  - Bias toward products from DIFFERENT categories than cart items
 *    (genuine cross-sell, not just alternatives)
 *  - Avoid products already in cart
 */

import type { Product } from '@/types';
import type { UserSignals } from '../types';
import { scoreProducts, avgPrice } from './scoring';

// ── Primary cross-sell ────────────────────────────────────────────────────────

/**
 * Given the current cart, recommend complementary products.
 *
 * @param cartProducts - Products currently in the cart
 * @param pool         - Full product catalogue to recommend from
 * @param signals      - Current user session signals
 * @param trendingIds  - Server-computed trending product IDs
 * @param limit        - Max results
 */
export function getCrossSell(
  cartProducts: Product[],
  pool:         Product[],
  signals:      UserSignals,
  trendingIds:  string[] = [],
  limit = 6,
): Product[] {
  if (cartProducts.length === 0) return [];

  const cartIdSet  = new Set(cartProducts.map(p => p.id));
  const cartCats   = [...new Set(cartProducts.map(p => p.categoryId))];
  const cartBrands = [...new Set(
    cartProducts.map(p => p.brand).filter((b): b is string => !!b)
  )];
  const priceAnchor = avgPrice(cartProducts);

  // Enrich signals: treat cart contents as viewed (high-intent)
  const enriched: UserSignals = {
    ...signals,
    viewedCategoryIds: [...new Set([...signals.viewedCategoryIds, ...cartCats])],
    viewedBrands:      [...new Set([...signals.viewedBrands, ...cartBrands])],
    cartCategoryIds:   cartCats,
    cartBrands:        cartBrands,
    cartProductIds:    [...cartIdSet],
  };

  const scored = scoreProducts(pool, enriched, {
    exclude:      [...cartIdSet],
    avoidViewed:  false,  // cross-sell can surface viewed-but-not-bought
    priceAnchor,
    trendingIds,
  });

  // Split: cross-category (preferred) vs same category
  const cartCatSet = new Set(cartCats);
  const cross      = scored.filter(s => !cartCatSet.has(s.product.categoryId));
  const same       = scored.filter(s =>  cartCatSet.has(s.product.categoryId));

  // 70% cross-category, 30% same-category
  const crossCount = Math.ceil(limit * 0.7);
  const sameCount  = limit - crossCount;

  return [
    ...cross.slice(0, crossCount).map(s => s.product),
    ...same.slice(0, sameCount).map(s => s.product),
  ].slice(0, limit);
}

// ── "You might also need" — for a single product context ─────────────────────

/**
 * Recommends what a customer buying `anchor` might also need.
 * Used on product detail page / quick view.
 */
export function getMightAlsoNeed(
  anchor:      Product,
  pool:        Product[],
  signals:     UserSignals,
  trendingIds: string[] = [],
  limit = 4,
): Product[] {
  const scored = scoreProducts(pool, signals, {
    exclude:     [anchor.id],
    priceAnchor: anchor.price,
    trendingIds,
  });

  // Prioritise cross-category genuine recommendations
  const crossCat = scored.filter(s => s.product.categoryId !== anchor.categoryId);
  const sameCat  = scored.filter(s => s.product.categoryId === anchor.categoryId);

  const crossCount = Math.ceil(limit * 0.65);
  const sameCount  = limit - crossCount;

  return [
    ...crossCat.slice(0, crossCount).map(s => s.product),
    ...sameCat.slice(0, sameCount).map(s => s.product),
  ].slice(0, limit);
}
