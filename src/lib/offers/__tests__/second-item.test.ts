/** "2nd item" offer: amounts, the two percentages, texts. */

import { describe, expect, it } from 'vitest';
import {
  SECOND_ITEM_OFFER, offerBoxCopy, secondItemFact, secondItemFeeName, secondItemLabel, secondItemMeta, secondItemNudge,
  secondItemOffer, secondItemPitch, secondItemTerms, type OfferLine,
} from '../second-item';
import { getStoreFAQ } from '@/lib/geo/faq';
import { storeFactsMarkdown } from '@/lib/geo/markdown';

const OFFER = { percent: 20, low: { below: 39, percent: 10 } };
const line = (unitPrice: number, quantity = 1): OfferLine => ({ unitPrice, quantity });
const discount = (...lines: OfferLine[]) => secondItemOffer(lines, OFFER).discount;

describe('secondItemOffer', () => {
  it('is the rule the owner asked for', () => {
    expect(SECOND_ITEM_OFFER).toEqual(OFFER);
  });

  it('needs two items', () => {
    expect(secondItemOffer([line(45)], OFFER)).toEqual({ discount: 0, percents: [], startsWithNext: true });
    expect(secondItemOffer([], OFFER)).toEqual({ discount: 0, percents: [], startsWithNext: false });
  });

  it('takes the same percentage off all items, for odd and even counts', () => {
    for (let n = 2; n <= 9; n++) {
      expect(discount(line(45, n)), `${n} items in one line`).toBe(9 * n);
      expect(discount(...Array.from({ length: n }, () => line(45))), `${n} products`).toBe(9 * n);
    }
    expect(discount(line(45), line(990))).toBe(207);
  });

  it('gives the low percentage to items under the limit only', () => {
    expect(secondItemOffer([line(29, 2)], OFFER)).toMatchObject({ discount: 5.8, percents: [10] });
    expect(secondItemOffer([line(38.99, 2)], OFFER)).toMatchObject({ discount: 7.8, percents: [10] });
    expect(secondItemOffer([line(39, 2)], OFFER)).toMatchObject({ discount: 15.6, percents: [20] });
    // a 45 DH case with its 29 DH screen protector: 9 + 2.90
    expect(secondItemOffer([line(29), line(45)], OFFER)).toMatchObject({ discount: 11.9, percents: [20, 10] });
  });

  it('looks at the price of one item, not of the line', () => {
    expect(discount(line(29, 3))).toBe(8.7);
  });

  it('stays exact with cents', () => {
    expect(discount(line(41.85, 2))).toBe(16.74);
    expect(discount(line(41.85, 3))).toBe(25.11);
    expect(discount(line(90.16), line(54.28), line(29))).toBe(31.79); // 18.032 + 10.856 + 2.90
  });

  it('is off at 0 %', () => {
    expect(secondItemOffer([line(45, 2)], { ...OFFER, percent: 0 })).toEqual({ discount: 0, percents: [], startsWithNext: false });
  });

  it('survives an odd saved cart', () => {
    expect(discount(line(45, 2.5), line(NaN), line(45, 0))).toBe(18);
  });
});

it('names the percentages the order really gets', () => {
  expect(secondItemFeeName([20])).toBe('Offre : -20 % dès 2 articles');
  expect(secondItemFeeName([20, 10])).toBe('Offre : -20 % et -10 % dès 2 articles');
  expect(secondItemLabel(false, [10]).replace(/\u00a0/g, ' ')).toBe('−10 % dès 2 articles');
  expect(secondItemLabel(true, [20, 10])).toBe('تخفيض 20% و10% من قطعتين فأكثر');
});

describe('texts about the offer', () => {
  it('promises each product its own percentage', () => {
    expect(secondItemPitch(45, true).title).toContain('20%');
    expect(secondItemPitch(29, true).title).toContain('10%');
    expect(secondItemPitch(29, false).title).toContain('−10');
  });

  it('never announces the high percentage without the low one or « up to »', () => {
    const texts = [
      ...(['fr', 'ar'] as const).flatMap(locale => [secondItemFact(locale), secondItemTerms(locale)]),
      ...[true, false].flatMap(isAr => [secondItemNudge(isAr), offerBoxCopy(isAr)?.detail, offerBoxCopy(isAr)?.scope]),
    ];
    for (const text of texts) {
      expect(text).toContain('10');
      expect(text).toContain('39');
    }
    for (const text of [secondItemMeta(true), offerBoxCopy(true)?.label]) expect(text).toContain('يصل إلى 20%');
    for (const text of [secondItemMeta(false), offerBoxCopy(false)?.label]) expect(text).toContain('Jusqu’à −20');
  });

  it('quotes the amounts the cart applies', () => {
    expect(discount(line(45), line(65))).toBe(110 - 88);
    for (const text of [offerBoxCopy(false)?.detail, offerBoxCopy(true)?.detail, secondItemFact('fr'), secondItemFact('ar')]) {
      expect(text).toContain('88');
      expect(text).toContain('110');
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
