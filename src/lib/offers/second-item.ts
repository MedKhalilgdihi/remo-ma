/**
 * lib/offers/second-item.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * "2nd item" offer on phone protection: from two cases, covers or screen
 * protectors in the cart, all of them get SECOND_ITEM_OFFER.percent off. Same
 * percentage for 2, 3 or 9 items (owner's rule, 2026-12-26; it was 20 % off
 * one item per pair, so a 3rd, 5th or 7th item brought nothing).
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

export const SECOND_ITEM_OFFER: { readonly percent: number } = { percent: 10 };

/** Name of the discount line on the WooCommerce order (admin, e-mails, invoice). */
export const secondItemFeeName = (percent = SECOND_ITEM_OFFER.percent): string =>
  `Offre : -${percent} % dès 2 articles`;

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
  /** One item so far: a second case or screen protector starts the discount */
  startsWithNext: boolean;
}

const cents = (mad: number): number => Math.round(mad * 100);

/**
 * Two eligible units or more → the percentage off all of them. Quantities
 * count: two of the same case are two items. Computed in cents, so 41.85 stays
 * exact.
 */
export function secondItemOffer(lines: readonly OfferLine[], percent = SECOND_ITEM_OFFER.percent): SecondItemResult {
  if (percent <= 0) return { discount: 0, startsWithNext: false };

  const units = lines
    .filter(line => line.eligible && line.unitPrice > 0 && line.quantity >= 1)
    .map(line => ({ price: cents(line.unitPrice), quantity: Math.floor(line.quantity) }));
  const count      = units.reduce((sum, unit) => sum + unit.quantity, 0);
  const total      = units.reduce((sum, unit) => sum + unit.price * unit.quantity, 0);
  const discounted = count >= 2 ? total : 0;

  return {
    discount:       Math.round((discounted * percent) / 100) / 100,
    startsWithNext: count === 1,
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
  return isRTL ? `تخفيض ${percent}% من قطعتين فأكثر` : `−${percent} % dès 2 articles`;
}

/** Product page: what two of this product cost. */
export function secondItemPitch(price: number, isRTL: boolean): { title: string; detail: string } {
  const { percent } = SECOND_ITEM_OFFER;
  const { discount } = secondItemOffer([{ unitPrice: price, quantity: 2, eligible: true }]);
  const pair = formatPrice(price * 2 - discount);
  const full = formatPrice(price * 2);
  return isRTL
    ? {
        title:  `تخفيض ${percent}% ابتداءً من قطعتين`,
        detail: `قطعتان مثل هذه بـ ${pair} بدل ${full}. يشمل كل الأغطية وواقيات الشاشة، ويمكنك الجمع بينها.`,
      }
    : {
        title:  `−${percent} % dès 2 articles`,
        detail: `Deux comme celui-ci : ${pair} au lieu de ${full}. Valable sur toutes les coques et protections d’écran, à combiner librement.`,
      };
}

/** Cart with one eligible product: the next one starts the discount. */
export function secondItemNudge(isRTL: boolean): string {
  const { percent } = SECOND_ITEM_OFFER;
  return isRTL
    ? `أضف غطاءً أو واقي شاشة آخر: تخفيض ${percent}% على القطعتين معاً.`
    : `Ajoutez une autre coque ou protection d’écran : −${percent} % sur les deux.`;
}

/** Full rule, for the terms of sale. Null when there is no offer. */
export function secondItemTerms(locale: 'fr' | 'ar'): string | null {
  const { percent } = SECOND_ITEM_OFFER;
  if (percent <= 0) return null;
  return locale === 'ar'
    ? `عرض ${percent}% ابتداءً من قطعتين: عند شراء قطعتين أو أكثر من الأغطية والحافظات وواقيات الشاشة في الطلب نفسه، يُخصم ${percent}% من ثمن هذه القطع كلها، مهما كان عددها. يُحسب التخفيض تلقائياً ويظهر في السلة قبل تأكيد الطلب.`
    : `Offre −${percent} % dès 2 articles : à partir de deux coques, pochettes ou protections d’écran dans une même commande, −${percent} % sur l’ensemble de ces articles, quel que soit leur nombre. La remise est calculée automatiquement et affichée dans le panier avant la validation.`;
}

/** Price of the worked example: most cases in the shop cost this (580 of 758, December 2026). */
const EXAMPLE_PRICE = 45;

function example(): { pair: string; full: string; unit: string } {
  const { discount } = secondItemOffer([{ unitPrice: EXAMPLE_PRICE, quantity: 2, eligible: true }]);
  const whole = (mad: number) => String(Math.round(mad * 100) / 100).replace('.', ',');
  return { unit: whole(EXAMPLE_PRICE), full: whole(EXAMPLE_PRICE * 2), pair: whole(EXAMPLE_PRICE * 2 - discount) };
}

/** Promotional box (components/offers/OfferBox.tsx). Null when there is no offer. */
export function offerBoxCopy(isAr: boolean) {
  const { percent } = SECOND_ITEM_OFFER;
  if (percent <= 0) return null;
  const { unit, full, pair } = example();
  return isAr
    ? {
        percent: `−${percent}%`,
        label:   `عرض ${percent}% ابتداءً من قطعتين`,
        title:   'عند شراء قطعتين أو أكثر من الأغطية وواقيات الشاشة',
        detail:  `غطاءان بثمن ${unit} درهماً للواحد: ${pair} درهماً بدل ${full}. التخفيض على كل القطع، ولكل الهواتف، ويُحسب في السلة تلقائياً بدون رمز.`,
        noCode:  '، بدون رمز',
        cta:     'اختر أغطيتك',
      }
    : {
        percent: `−${percent} %`,
        label:   `Offre −${percent} % dès 2 articles`,
        title:   'dès 2 coques ou protections d’écran',
        detail:  `Deux coques à ${unit} DH : ${pair} DH au lieu de ${full} DH. Remise sur tous les articles, pour tous les téléphones, calculée dans le panier sans code.`,
        noCode:  ', sans code',
        cta:     'Choisir mes coques',
      };
}

/**
 * The offer as one quotable fact: homepage FAQ and its JSON-LD, llms.txt,
 * Markdown pages, MCP policies. Null when there is no offer.
 */
export function secondItemFact(locale: 'fr' | 'ar'): string | null {
  const { percent } = SECOND_ITEM_OFFER;
  if (percent <= 0) return null;
  const { unit, full, pair } = example();
  return locale === 'ar'
    ? `تخفيض ${percent}% على كل الأغطية والحافظات وواقيات الشاشة ابتداءً من قطعتين في الطلب نفسه، مهما كان عددها. مثال: غطاءان بثمن ${unit} درهماً للواحد بـ ${pair} درهماً بدل ${full}. يُحسب التخفيض في السلة تلقائياً، بدون رمز.`
    : `−${percent} % sur toutes les coques, pochettes et protections d’écran dès 2 articles dans la même commande, quel que soit leur nombre. Exemple : deux coques à ${unit} DH coûtent ${pair} DH au lieu de ${full} DH. La remise se calcule seule dans le panier, sans code.`;
}

/** Short mention for meta descriptions, with a trailing space. '' when there is no offer. */
export function secondItemMeta(isAr: boolean): string {
  const { percent } = SECOND_ITEM_OFFER;
  if (percent <= 0) return '';
  return isAr ? `تخفيض ${percent}% ابتداءً من قطعتين. ` : `−${percent} % dès 2 articles. `;
}
