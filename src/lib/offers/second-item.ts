/**
 * lib/offers/second-item.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * "2nd item" offer on phone protection: for every two cases, covers or screen
 * protectors in the cart, the cheaper one gets SECOND_ITEM_OFFER.percent off.
 *
 * Why: delivery costs 10–30 DH, which is heavy on a single 45 DH case.
 *
 * One rule, three users: the cart and checkout show it, /api/orders applies it
 * again from the live WooCommerce prices and records it on the order. To change
 * or stop the offer, change `percent` here only (0 = no offer anywhere).
 *
 * Pure functions, no I/O — safe in server and client components.
 */

import { formatPrice } from '@/lib/utils';

export const SECOND_ITEM_OFFER: { readonly percent: number } = { percent: 20 };

/** Name of the discount line on the WooCommerce order (admin, e-mails, invoice). */
export const secondItemFeeName = (percent = SECOND_ITEM_OFFER.percent): string =>
  `Offre 2e article : -${percent} % sur le moins cher`;

/** WooCommerce categories in the offer: « Protection » and all its children. */
const OFFER_CATEGORY = /^(?:(?:coques|pochette)-.+|protection|verre-trempe)$/;

export function isOfferCategory(slugs: readonly string[]): boolean {
  return slugs.some(slug => OFFER_CATEGORY.test(slug));
}

export interface OfferLine {
  unitPrice: number;
  quantity:  number;
  /** The product is in the offer (Product.inSecondItemOffer) */
  eligible:  boolean;
}

export interface SecondItemResult {
  /** Amount taken off the order, in MAD (0 = offer not reached) */
  discount: number;
  /** One more case or screen protector would bring another discount */
  oneMoreCounts: boolean;
}

const cents = (mad: number): number => Math.round(mad * 100);

/**
 * n eligible units → the n/2 cheapest are discounted. Quantities count: two of
 * the same case are two items. Computed in cents, so 41.85 stays exact.
 */
export function secondItemOffer(lines: readonly OfferLine[], percent = SECOND_ITEM_OFFER.percent): SecondItemResult {
  if (percent <= 0) return { discount: 0, oneMoreCounts: false };

  const units = lines
    .filter(line => line.eligible && line.unitPrice > 0 && line.quantity >= 1)
    .flatMap(line => Array<number>(Math.floor(line.quantity)).fill(cents(line.unitPrice)))
    .sort((a, b) => a - b);
  const discounted = units.slice(0, Math.floor(units.length / 2)).reduce((sum, unit) => sum + unit, 0);

  return {
    discount:      Math.round((discounted * percent) / 100) / 100,
    oneMoreCounts: units.length % 2 === 1,
  };
}

/** The offer for cart items (Zustand store shape). */
export function cartSecondItemOffer(
  items: ReadonlyArray<{ unitPrice: number; quantity: number; product: { inSecondItemOffer?: boolean } }>,
): SecondItemResult {
  return secondItemOffer(items.map(item => ({
    unitPrice: item.unitPrice,
    quantity:  item.quantity,
    eligible:  !!item.product.inSecondItemOffer,
  })));
}

// ── Copy (FR / AR) ────────────────────────────────────────────────────────────

/** Short label of the discount line in the totals. */
export function secondItemLabel(isRTL: boolean, percent = SECOND_ITEM_OFFER.percent): string {
  return isRTL ? `عرض القطعة الثانية (${percent}%)` : `Offre 2e article (−${percent} %)`;
}

/** Product page: what two of this product cost. */
export function secondItemPitch(price: number, isRTL: boolean): { title: string; detail: string } {
  const { percent } = SECOND_ITEM_OFFER;
  const { discount } = secondItemOffer([{ unitPrice: price, quantity: 2, eligible: true }]);
  const pair = formatPrice(price * 2 - discount);
  const full = formatPrice(price * 2);
  return isRTL
    ? {
        title:  `تخفيض ${percent}% على القطعة الثانية (الأقل ثمناً)`,
        detail: `قطعتان مثل هذه بـ ${pair} بدل ${full}. يشمل كل الأغطية وواقيات الشاشة.`,
      }
    : {
        title:  `−${percent} % sur le 2e article (le moins cher)`,
        detail: `Deux comme celui-ci : ${pair} au lieu de ${full}. Valable sur toutes les coques et protections d’écran.`,
      };
}

/** Cart: one more eligible product brings the discount. */
export function secondItemNudge(isRTL: boolean): string {
  const { percent } = SECOND_ITEM_OFFER;
  return isRTL
    ? `أضف غطاءً أو واقي شاشة آخر واحصل على تخفيض ${percent}% على الأقل ثمناً.`
    : `Ajoutez une autre coque ou protection d’écran : −${percent} % sur la moins chère.`;
}

/** Full rule, for the terms of sale. Null when there is no offer. */
export function secondItemTerms(locale: 'fr' | 'ar'): string | null {
  const { percent } = SECOND_ITEM_OFFER;
  if (percent <= 0) return null;
  return locale === 'ar'
    ? `عرض القطعة الثانية: عند شراء قطعتين من الأغطية والحافظات وواقيات الشاشة، يُخصم ${percent}% من ثمن الأقل ثمناً، وهكذا عن كل قطعتين في الطلب نفسه. يُحسب التخفيض تلقائياً ويظهر في السلة قبل تأكيد الطلب.`
    : `Offre 2e article : pour deux coques, pochettes ou protections d’écran achetées, −${percent} % sur la moins chère, et ainsi de suite pour chaque paire d’une même commande. La remise est calculée automatiquement et affichée dans le panier avant la validation.`;
}
