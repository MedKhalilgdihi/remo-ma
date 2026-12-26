/**
 * lib/catalog/category-summary.server.ts — real facts about a category, for
 * its page (meta description, "En bref") and its Markdown version.
 */

import { getProductsByCategory } from '@/lib/woocommerce.server';
import { DELIVERY_DAYS_TYPICAL, RETURN_WINDOW_DAYS, daysFr, withinDaysAr } from '@/lib/geo/facts';
import { isOfferCategory, secondItemMeta } from '@/lib/offers/second-item';
import { productsAr } from './phone-brands';

/** Products per page of a category, in HTML and in Markdown. */
export const CATEGORY_PAGE_SIZE = 24;

export interface PriceRange { min: number; max: number }

/**
 * Lowest and highest real price in a category — two tiny cached requests
 * (1 product each). Shared by generateMetadata, the page and its Markdown
 * version: Next.js de-duplicates identical fetches within one request.
 */
export async function getCategoryPriceRange(categoryId: string): Promise<PriceRange | null> {
  try {
    const [cheapest, dearest] = await Promise.all([
      getProductsByCategory(categoryId, { per_page: 1, orderby: 'price', order: 'asc',  status: 'publish' }, { revalidate: 3600 }),
      getProductsByCategory(categoryId, { per_page: 1, orderby: 'price', order: 'desc', status: 'publish' }, { revalidate: 3600 }),
    ]);
    const min = cheapest[0]?.price ?? 0;
    const max = dearest[0]?.price ?? 0;
    return min > 0 && max > 0 ? { min, max } : null;
  } catch {
    return null;
  }
}

function dh(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

/**
 * One factual sentence about the category ("En bref"): real count, real
 * price range, delivery / payment / returns from lib/geo/facts.ts. Used as
 * meta description and shown on the page — answer-first for AI engines.
 */
export function categorySummary(slug: string, name: string, count: number | undefined, range: PriceRange | null, isAr: boolean): string {
  const t = DELIVERY_DAYS_TYPICAL;
  const offer = isOfferCategory([slug]) ? secondItemMeta(isAr) : '';
  if (isAr) {
    const what  = count ? `${name}: ${productsAr(count)}` : name;
    const price = !range ? ''
      : range.min === range.max ? ` بسعر ${dh(range.min)} درهماً`
      : ` من ${dh(range.min)} إلى ${dh(range.max)} درهماً`;
    return `${what}${price}. ${offer}توصيل لكل المدن المغربية خلال ${t.min} إلى ${t.max} أيام، الدفع عند الاستلام، وإرجاع مجاني ${withinDaysAr(RETURN_WINDOW_DAYS)}.`;
  }
  const what  = count ? `${name} au Maroc : ${count} produit${count > 1 ? 's' : ''}` : `${name} au Maroc`;
  const price = !range ? ''
    : range.min === range.max ? ` à ${dh(range.min)} DH`
    : ` de ${dh(range.min)} à ${dh(range.max)} DH`;
  return `${what}${price}. ${offer}Livraison en ${t.min} à ${t.max} jours partout au Maroc, paiement à la livraison, retour gratuit sous ${daysFr(RETURN_WINDOW_DAYS)}.`;
}
