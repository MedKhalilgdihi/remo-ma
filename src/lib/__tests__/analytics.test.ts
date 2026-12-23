/**
 * Store events sent to Google Analytics — unit tests
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { useCartStore } from '@/store/cartStore';
import {
  trackBeginCheckout, trackCheckoutError, trackPurchase, trackShippingInfo, trackViewItem,
} from '@/lib/analytics';
import type { CartItem, Product } from '@/types';

type Params = Record<string, unknown>;

const product = (overrides: Partial<Product> = {}): Product => ({
  id: '101',
  slug: 'coque-a16',
  name: { fr: 'Coque Galaxy A16', ar: 'غطاء Galaxy A16' },
  description: { fr: '', ar: '' },
  price: 45,
  currency: 'MAD',
  images: [],
  categoryId: '7',
  brand: 'Samsung',
  sku: 'A16',
  stock: 5,
  status: 'active',
  createdAt: '2026-12-22T00:00:00Z',
  updatedAt: '2026-12-22T00:00:00Z',
  ...overrides,
});

const line = (p: Product, quantity: number): CartItem => ({
  id: p.id, productId: p.id, product: p, quantity, unitPrice: p.price, totalPrice: p.price * quantity,
});

let events: Array<{ event: string; params: Params }>;

beforeEach(() => {
  useCartStore.setState({ items: [] });
  events = [];
  vi.stubGlobal('window', {
    gtag: (_command: string, event: string, params: Params) => { events.push({ event, params }); },
  });
});
afterEach(() => { vi.unstubAllGlobals(); });

describe('cart events', () => {
  it('sends add_to_cart with the added quantity, not the cart total', () => {
    const { addItem } = useCartStore.getState();
    addItem(product(), 2);
    addItem(product(), 1);
    expect(events.map((e) => [e.event, e.params.value])).toEqual([['add_to_cart', 90], ['add_to_cart', 45]]);
    expect(events[0].params).toEqual({
      currency: 'MAD',
      value: 90,
      items: [{ item_id: '101', item_name: 'Coque Galaxy A16', price: 45, quantity: 2, item_brand: 'Samsung' }],
    });
  });

  it('turns quantity changes into add_to_cart / remove_from_cart for the difference', () => {
    const { addItem, updateQuantity } = useCartStore.getState();
    addItem(product(), 1);
    updateQuantity('101', 3);
    updateQuantity('101', 2);
    updateQuantity('101', 2);
    updateQuantity('101', 0);
    expect(events.slice(1).map((e) => [e.event, e.params.value])).toEqual([
      ['add_to_cart', 90], ['remove_from_cart', 45], ['remove_from_cart', 90],
    ]);
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('counts a removed product once, and nothing for clearCart or an unknown product', () => {
    const { addItem, removeItem, clearCart } = useCartStore.getState();
    addItem(product(), 2);
    removeItem('101');
    removeItem('101');
    addItem(product(), 1);
    clearCart();
    expect(events.map((e) => e.event)).toEqual(['add_to_cart', 'remove_from_cart', 'add_to_cart']);
  });

  it('names the chosen option', () => {
    const withColor = product({
      variantGroups: [{ id: 'color', name: { fr: 'Couleur', ar: 'اللون' }, variants: [
        { id: 'noir', name: { fr: 'Noir', ar: 'أسود' }, value: '#000', stock: 1 },
      ] }],
    });
    useCartStore.getState().addItem(withColor, 1, { color: 'noir' });
    expect(events[0].params.items).toMatchObject([{ item_variant: 'Noir' }]);
  });
});

describe('checkout events', () => {
  const cart = [line(product(), 2), line(product({ id: '102', price: 0.1 }), 3)];

  it('rounds the value and keeps the delivery fee out of it', () => {
    trackBeginCheckout(cart);
    trackShippingInfo(cart, 35);
    trackShippingInfo(cart, 0);
    expect(events.map((e) => e.params.value)).toEqual([90.3, 90.3, 90.3]);
    expect(events.slice(1).map((e) => e.params.shipping_tier)).toEqual(['35 MAD', 'gratuite']);
  });

  it('sends the order as WooCommerce priced it', () => {
    trackPurchase({ number: '5012', total: 135, shipping: 35 }, cart);
    expect(events[0]).toMatchObject({
      event: 'purchase',
      params: { transaction_id: '5012', currency: 'MAD', value: 100, shipping: 35 },
    });
  });

  it('reports refused fields by name only', () => {
    trackCheckoutError('validation', ['phone', 'citySelect']);
    expect(events).toEqual([
      { event: 'checkout_error', params: { error_type: 'validation', error_fields: 'citySelect,phone' } },
    ]);
  });
});

describe('safety', () => {
  it('never throws, even with a broken product or no browser', () => {
    const broken = [{ ...line(product(), 1), product: {} as Product }];
    expect(() => trackPurchase({ number: '1', total: 10, shipping: 0 }, broken)).not.toThrow();
    vi.stubGlobal('window', undefined);
    expect(() => trackViewItem(product())).not.toThrow();
  });

  it('does nothing when analytics is off', () => {
    vi.stubGlobal('window', {});
    expect(() => trackViewItem(product())).not.toThrow();
  });
});
