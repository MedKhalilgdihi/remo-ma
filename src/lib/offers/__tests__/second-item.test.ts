/** "2nd item" offer: amounts, eligible categories, cart totals. */

import { describe, expect, it } from 'vitest';
import { isOfferCategory, secondItemOffer, secondItemTerms, type OfferLine } from '../second-item';

const line = (unitPrice: number, quantity = 1, eligible = true): OfferLine => ({ unitPrice, quantity, eligible });
const discount = (lines: OfferLine[], percent = 20) => secondItemOffer(lines, percent).discount;

describe('secondItemOffer', () => {
  it('needs two items', () => {
    expect(secondItemOffer([line(45)], 20)).toEqual({ discount: 0, oneMoreCounts: true });
    expect(secondItemOffer([], 20)).toEqual({ discount: 0, oneMoreCounts: false });
  });

  it('takes the percentage off the cheaper item of a pair', () => {
    expect(discount([line(45, 2)])).toBe(9);
    expect(discount([line(45), line(79)])).toBe(9);
    expect(discount([line(245), line(29)])).toBe(5.8);
  });

  it('discounts one item per pair, the cheapest ones', () => {
    expect(discount([line(45, 3)])).toBe(9);
    expect(discount([line(45, 4)])).toBe(18);
    expect(discount([line(245, 2), line(45), line(29)])).toBe(14.8); // 20 % of 45 + 29
  });

  it('leaves out products outside the offer', () => {
    expect(discount([line(45), line(990, 1, false)])).toBe(0);
    expect(discount([line(45, 2), line(20, 2, false)])).toBe(9);
  });

  it('stays exact with cents', () => {
    expect(discount([line(41.85, 2)])).toBe(8.37);
    expect(discount([line(45, 2)], 30)).toBe(13.5);
    expect(discount([line(90.16, 2)], 15)).toBe(13.52);
  });

  it('is off at 0 %', () => {
    expect(secondItemOffer([line(45, 2)], 0)).toEqual({ discount: 0, oneMoreCounts: false });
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
