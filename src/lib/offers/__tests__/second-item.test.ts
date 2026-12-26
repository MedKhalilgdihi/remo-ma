/** "2nd item" offer: amounts, eligible categories, cart totals. */

import { describe, expect, it } from 'vitest';
import {
  SECOND_ITEM_OFFER, isOfferCategory, offerBoxCopy, secondItemFact, secondItemMeta, secondItemOffer, secondItemTerms, type OfferLine,
} from '../second-item';
import { getStoreFAQ } from '@/lib/geo/faq';
import { storeFactsMarkdown } from '@/lib/geo/markdown';

const line = (unitPrice: number, quantity = 1, eligible = true): OfferLine => ({ unitPrice, quantity, eligible });
const discount = (lines: OfferLine[], percent = 10) => secondItemOffer(lines, percent).discount;

describe('secondItemOffer', () => {
  it('needs two items', () => {
    expect(secondItemOffer([line(45)], 10)).toEqual({ discount: 0, startsWithNext: true });
    expect(secondItemOffer([], 10)).toEqual({ discount: 0, startsWithNext: false });
  });

  it('takes the same percentage off all items, for odd and even counts', () => {
    for (let n = 2; n <= 9; n++) {
      expect(discount([line(45, n)]), `${n} items in one line`).toBe(4.5 * n);
      expect(discount(Array.from({ length: n }, () => line(45))), `${n} products`).toBe(4.5 * n);
    }
    expect(discount([line(45), line(79), line(29)])).toBe(15.3); // 10 % of 153
  });

  it('leaves out products outside the offer', () => {
    expect(discount([line(45), line(990, 1, false)])).toBe(0);
    expect(discount([line(45, 2), line(20, 2, false)])).toBe(9);
  });

  it('stays exact with cents', () => {
    expect(discount([line(41.85, 2)])).toBe(8.37);
    expect(discount([line(41.85, 3)])).toBe(12.56);
    expect(discount([line(45, 2)], 15)).toBe(13.5);
  });

  it('is off at 0 %', () => {
    expect(secondItemOffer([line(45, 2)], 0)).toEqual({ discount: 0, startsWithNext: false });
  });

  it('survives an odd saved cart', () => {
    expect(discount([line(45, 2.5), line(NaN), line(45, 0)])).toBe(9);
  });
});

describe('offer scope', () => {
  it('covers cases, covers and screen protectors of every brand', () => {
    for (const slug of ['protection', 'verre-trempe', 'coques-iphone', 'coques-tablette', 'pochette-xiaomi']) {
      expect(isOfferCategory([slug]), slug).toBe(true);
    }
    expect(isOfferCategory(['coques-samsung', 'coques-tablette'])).toBe(true);
  });

  it('leaves out the other categories', () => {
    for (const slug of ['chargeurs-rapides', 'cables', 'supports-telephone', 'accessories', 'casques-bluetooth']) {
      expect(isOfferCategory([slug]), slug).toBe(false);
    }
    expect(isOfferCategory([])).toBe(false);
  });
});

it('states the rule in both languages', () => {
  expect(secondItemTerms('fr')).toContain('%');
  expect(secondItemTerms('ar')).toContain('%');
});

describe('texts about the offer', () => {
  it('quotes the amounts the cart applies', () => {
    const { discount: off } = secondItemOffer([line(45, 2)]);
    for (const text of [offerBoxCopy(false)?.detail, offerBoxCopy(true)?.detail, secondItemFact('fr'), secondItemFact('ar')]) {
      expect(text).toContain(String(90 - off).replace('.', ','));
      expect(text).toContain('90');
    }
    for (const text of [secondItemMeta(false), secondItemMeta(true), secondItemFact('fr'), secondItemFact('ar')]) {
      expect(text).toContain(String(SECOND_ITEM_OFFER.percent));
    }
  });

  it('reaches the homepage FAQ, the Markdown facts and both languages', () => {
    for (const locale of ['fr', 'ar'] as const) {
      const fact = secondItemFact(locale) ?? '';
      expect(getStoreFAQ(locale).filter(entry => entry.answer.includes(fact))).toHaveLength(1);
      expect(storeFactsMarkdown(locale)).toContain(fact);
    }
  });
});
