import { describe, it, expect } from 'vitest';
import {
  STORE_FIELDS, storeDefinition, storeHeadline, storeRangeShort, storeTitle, storeTopics,
} from '../store-scope';
import { secondItemMeta } from '@/lib/offers/second-item';
import { getStoreFAQ } from '@/lib/geo/faq';

describe('store scope', () => {
  it('names every field in the definition, in both languages', () => {
    for (const l of ['fr', 'ar'] as const) {
      for (const field of STORE_FIELDS) expect(storeDefinition(l)).toContain(field[l]);
      expect(storeTopics(l)).toHaveLength(STORE_FIELDS.length);
    }
  });

  it('fits a search result', () => {
    for (const l of ['fr', 'ar']) {
      expect(storeTitle(l).length).toBeLessThanOrEqual(60);
      // Title and <h1> say more than phone cases
      expect(storeTitle(l) + storeHeadline(l)).toMatch(/PC|الحاسوب/);
    }
    // app/[locale]/page.tsx: range + offer + delivery and payment
    expect(`${storeRangeShort('fr')} ${secondItemMeta(false)}Livraison en 1 à 5 jours, paiement à la livraison.`.length).toBeLessThanOrEqual(160);
  });

  it('never says the shop sells phones or computers', () => {
    const all = ['fr', 'ar'].map(l => [storeTitle(l), storeHeadline(l), storeRangeShort(l), storeDefinition(l)].join(' ')).join(' ');
    expect(all).not.toMatch(/smartphones|ordinateurs|هواتف ذكية/i);
  });

  it('opens the shop FAQ', () => {
    expect(getStoreFAQ('fr')[0].answer).toBe(storeDefinition('fr'));
    expect(getStoreFAQ('ar')[0].answer).toBe(storeDefinition('ar'));
  });
});
