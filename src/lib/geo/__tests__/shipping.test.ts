/**
 * Delivery fee rules shared by cart, checkout and /api/orders.
 */

import { describe, it, expect } from 'vitest';
import {
  FREE_SHIPPING_THRESHOLD,
  DEFAULT_SHIPPING_FEE,
  orderShippingFee,
  amountToFreeShipping,
  shippingFeeForCity,
  shippingFeeSentence,
} from '@/lib/geo/facts';
import { CHECKOUT_REGIONS, regionForCity } from '@/lib/geo/checkout-cities';

describe('orderShippingFee', () => {
  it('charges the city fee below the threshold', () => {
    expect(orderShippingFee('Rabat', 100)).toBe(10);
    expect(orderShippingFee('Casablanca', 499)).toBe(29);
    expect(orderShippingFee('Ville inconnue', 100)).toBe(DEFAULT_SHIPPING_FEE);
  });

  it('is free from the threshold, in every city', () => {
    expect(orderShippingFee('Rabat', FREE_SHIPPING_THRESHOLD)).toBe(0);
    expect(orderShippingFee('Dakhla', 1200)).toBe(0);
  });

  it('tells how much is missing for free delivery', () => {
    expect(amountToFreeShipping(380)).toBe(FREE_SHIPPING_THRESHOLD - 380);
    expect(amountToFreeShipping(900)).toBe(0);
  });

  it('mentions free delivery in the published fee sentence', () => {
    expect(shippingFeeSentence('fr')).toContain(String(FREE_SHIPPING_THRESHOLD));
    expect(shippingFeeSentence('ar')).toContain(String(FREE_SHIPPING_THRESHOLD));
  });
});

describe('checkout cities', () => {
  it('lists each city once', () => {
    const all = CHECKOUT_REGIONS.flatMap(r => r.cities.map(c => c.fr));
    expect(new Set(all).size).toBe(all.length);
  });

  it('derives the region from the city', () => {
    expect(regionForCity('Salé')).toBe('Rabat-Salé-Kénitra');
    expect(regionForCity('Nowhere')).toBe('');
  });

  it('uses the fee table spelling for the zone cities', () => {
    expect(shippingFeeForCity('Kénitra')).toBe(15);
    expect(shippingFeeForCity('Tanger')).toBe(25);
  });
});
