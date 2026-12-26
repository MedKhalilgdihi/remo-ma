/**
 * lib/offers/second-item.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * "2nd item" offer on the whole shop: from two items in the cart, any mix of
 * products, every item gets `percent` off, or `low.percent` when it costs less
 * than `low.below` MAD (small margin). Same percentages for 2, 3 or 9 items.
 * Owner's rule, 2026-12-26; that morning it was 10 % on cases and screen
 * protectors only.
 *
 * Why: delivery costs 10–30 DH, which is heavy on a single 45 DH case.
 *
 * One rule, three users: the cart and checkout show it, /api/orders applies it
 * again from the live WooCommerce prices and records it on the order. To change
 * or stop the offer, change SECOND_ITEM_OFFER only (percent 0 = no offer
 * anywhere): the texts below follow.
 *
 * Pure functions, no I/O — safe in server and client components.
 */

import { formatPrice } from '@/lib/utils';

export interface OfferRule {
  readonly percent: number;
  /** Cheaper items: a unit price under `below` MAD gets this percentage instead */
  readonly low: { readonly below: number; readonly percent: number };
}

export const SECOND_ITEM_OFFER: OfferRule = { percent: 20, low: { below: 39, percent: 10 } };

export interface OfferLine {
  unitPrice: number;
  quantity:  number;
}

export interface SecondItemResult {
  /** Amount taken off the order, in MAD (0 = offer not reached) */
  discount: number;
  /** Percentages applied, highest first ([] = offer not reached) */
  percents: number[];
  /** One item so far: a second one starts the discount */
  startsWithNext: boolean;
}

const cents = (mad: number): number => Math.round(mad * 100);

/** What an item of this price gets, once there are two items. */
const percentFor = (unitPrice: number, offer: OfferRule): number =>
  unitPrice < offer.low.below ? offer.low.percent : offer.percent;

/**
 * Two units or more → each one's percentage off. Quantities count: two of the
 * same case are two items. Computed in cents and rounded once, so 41.85 stays
 * exact.
 */
export function secondItemOffer(lines: readonly OfferLine[], offer = SECOND_ITEM_OFFER): SecondItemResult {
  if (offer.percent <= 0) return { discount: 0, percents: [], startsWithNext: false };

  const units = lines
    .filter(line => line.unitPrice > 0 && line.quantity >= 1)
    .map(line => ({
      price:    cents(line.unitPrice),
      quantity: Math.floor(line.quantity),
      percent:  percentFor(line.unitPrice, offer),
    }));
  const count = units.reduce((sum, unit) => sum + unit.quantity, 0);
  if (count < 2) return { discount: 0, percents: [], startsWithNext: count === 1 };

  const off = units.reduce((sum, unit) => sum + unit.price * unit.quantity * unit.percent, 0);
  return {
    discount:       Math.round(off / 100) / 100,
    percents:       [...new Set(units.map(unit => unit.percent))].filter(p => p > 0).sort((a, b) => b - a),
    startsWithNext: false,
  };
}

/** Name of the discount line on the WooCommerce order (admin, e-mails, invoice). */
export const secondItemFeeName = (percents: readonly number[]): string =>
  `Offre : ${percents.map(p => `-${p} %`).join(' et ')} dès 2 articles`;

// ── Copy (FR / AR) ────────────────────────────────────────────────────────────

/** Short label of the discount line in the totals, with the percentages this cart gets. */
export function secondItemLabel(isRTL: boolean, percents: readonly number[]): string {
  return isRTL
    ? `تخفيض ${percents.map(p => `${p}%`).join(' و')} من قطعتين فأكثر`
    : `${percents.map(p => `−${p} %`).join(' et ')} dès 2 articles`;
}

/** Product page: what two of this product cost. */
export function secondItemPitch(price: number, isRTL: boolean): { title: string; detail: string } {
  const percent = percentFor(price, SECOND_ITEM_OFFER);
  const { discount } = secondItemOffer([{ unitPrice: price, quantity: 2 }]);
  const pair = formatPrice(price * 2 - discount);
  const full = formatPrice(price * 2);
  return isRTL
    ? {
        title:  `تخفيض ${percent}% عند شراء قطعتين أو أكثر`,
        detail: `قطعتان مثل هذه بـ ${pair} بدل ${full}. ويمكنك جمعها مع أي منتج آخر من المتجر.`,
      }
    : {
        title:  `−${percent} % dès 2 articles`,
        detail: `Deux comme celui-ci : ${pair} au lieu de ${full}. À combiner avec n’importe quel autre produit de la boutique.`,
      };
}

/** Cart with one item: the next one starts the discount. */
export function secondItemNudge(isRTL: boolean): string {
  const { percent, low } = SECOND_ITEM_OFFER;
  return isRTL
    ? `أضف أي منتج آخر: تخفيض ${percent}% على القطعتين (${low.percent}% لما ثمنه أقل من ${low.below} درهماً).`
    : `Ajoutez n’importe quel autre article : −${percent} % sur les deux (−${low.percent} % à moins de ${low.below} DH).`;
}

/** Full rule, for the terms of sale. Null when there is no offer. */
export function secondItemTerms(locale: 'fr' | 'ar'): string | null {
  const { percent, low } = SECOND_ITEM_OFFER;
  if (percent <= 0) return null;
  return locale === 'ar'
    ? `عرض قطعتين أو أكثر: ابتداءً من قطعتين في الطلب نفسه، من أي منتجات المتجر، يُخصم ${percent}% من ثمن كل قطعة ثمنها ${low.below} درهماً أو أكثر، و${low.percent}% من ثمن كل قطعة ثمنها أقل من ${low.below} درهماً، مهما كان عدد القطع. لا يشمل التخفيض رسوم التوصيل. يُحسب تلقائياً ويظهر في السلة قبل تأكيد الطلب.`
    : `Offre dès 2 articles : à partir de deux articles dans une même commande, tous produits confondus, −${percent} % sur chaque article à ${low.below} DH ou plus et −${low.percent} % sur chaque article à moins de ${low.below} DH, quel que soit leur nombre. Les frais de livraison ne sont pas remisés. La remise est calculée automatiquement et affichée dans le panier avant la validation.`;
}

/** Worked example: two departments, at prices found in the shop (December 2026). */
const EXAMPLE = { phoneCase: 45, phoneStand: 65 };

function example(isAr: boolean): string {
  const { phoneCase, phoneStand } = EXAMPLE;
  const full = phoneCase + phoneStand;
  const { discount } = secondItemOffer([phoneCase, phoneStand].map(unitPrice => ({ unitPrice, quantity: 1 })));
  const pair = String(Math.round((full - discount) * 100) / 100).replace('.', ',');
  return isAr
    ? `مثال: غطاء بـ${phoneCase} درهماً مع حامل هاتف بـ${phoneStand} درهماً، المجموع ${pair} درهماً بدل ${full}.`
    : `Exemple : une coque à ${phoneCase} DH et un support de téléphone à ${phoneStand} DH, ${pair} DH au lieu de ${full} DH.`;
}

/** Promotional box (components/offers/OfferBox.tsx). Null when there is no offer. */
export function offerBoxCopy(isAr: boolean) {
  const { percent, low } = SECOND_ITEM_OFFER;
  if (percent <= 0) return null;
  return isAr
    ? {
        percent: `−${percent}%`,
        label:   `تخفيض يصل إلى ${percent}% عند شراء قطعتين أو أكثر`,
        title:   'عند شراء قطعتين أو أكثر',
        detail:  `على كل منتجات المتجر، ومن أي قسم تختار (${low.percent}% للمنتجات التي ثمنها أقل من ${low.below} درهماً). ${example(true)} يُحسب التخفيض في السلة تلقائياً، بدون رمز.`,
        scope:   `، من أي قسم (${low.percent}% لما ثمنه أقل من ${low.below} درهماً)`,
        cta:     'تصفّح الأقسام',
      }
    : {
        percent: `−${percent} %`,
        label:   `Jusqu’à −${percent} % dès 2 articles`,
        title:   'dès 2 articles',
        detail:  `Sur toute la boutique, tous rayons confondus (−${low.percent} % pour les articles à moins de ${low.below} DH). ${example(false)} Remise automatique dans le panier, sans code.`,
        scope:   `, tous rayons confondus (−${low.percent} % à moins de ${low.below} DH)`,
        cta:     'Voir les rayons',
      };
}

/**
 * The offer as one quotable fact: homepage FAQ and its JSON-LD, llms.txt,
 * Markdown pages, MCP policies. Null when there is no offer.
 */
export function secondItemFact(locale: 'fr' | 'ar'): string | null {
  const { percent, low } = SECOND_ITEM_OFFER;
  if (percent <= 0) return null;
  return locale === 'ar'
    ? `عند شراء قطعتين أو أكثر في الطلب نفسه، من أي أقسام المتجر، تخفيض ${percent}% على كل منتج ثمنه ${low.below} درهماً أو أكثر، و${low.percent}% على كل منتج ثمنه أقل من ${low.below} درهماً. ${example(true)} يُحسب التخفيض في السلة تلقائياً، بدون رمز.`
    : `Dès 2 articles dans la même commande, tous rayons confondus : −${percent} % sur chaque article à ${low.below} DH ou plus, −${low.percent} % sur chaque article à moins de ${low.below} DH. ${example(false)} La remise se calcule seule dans le panier, sans code.`;
}

/** Short mention for meta descriptions, with a trailing space. '' when there is no offer. */
export function secondItemMeta(isAr: boolean): string {
  const { percent } = SECOND_ITEM_OFFER;
  if (percent <= 0) return '';
  return isAr ? `تخفيض يصل إلى ${percent}% عند شراء قطعتين أو أكثر. ` : `Jusqu’à −${percent} % dès 2 articles. `;
}
