/**
 * Cart store — unit tests
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { useCartStore, mergePersistedCart } from '../cartStore';
import type { Product } from '@/types';
import { DEFAULT_SHIPPING_FEE, FREE_SHIPPING_THRESHOLD } from '@/lib/geo/facts';
import { SECOND_ITEM_OFFER } from '@/lib/offers/second-item';

// Minimal product fixture
const mockProduct = (overrides: Partial<Product> = {}): Product => ({
  id: '1',
  slug: 'test-product',
  name: { fr: 'Produit Test', ar: 'منتج تجريبي' },
  description: { fr: 'Desc', ar: 'وصف' },
  price: 100,
  currency: 'MAD',
  images: [],
  categoryId: 'c1',
  sku: 'TST-001',
  stock: 10,
  status: 'active',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  ...overrides,
});

describe('cartStore', () => {
  beforeEach(() => {
    // Reset cart before each test
    useCartStore.getState().clearCart();
  });

  it('adds item to empty cart', () => {
    const { addItem } = useCartStore.getState();
    addItem(mockProduct());
    const state = useCartStore.getState();
    expect(state.items).toHaveLength(1);
    expect(state.items[0].quantity).toBe(1);
    expect(state.items[0].unitPrice).toBe(100);
    expect(state.itemCount).toBe(1);
  });

  it('increments quantity when same product added', () => {
    const { addItem } = useCartStore.getState();
    const product = mockProduct();
    addItem(product, 1);
    addItem(product, 2);
    const state = useCartStore.getState();
    expect(state.items).toHaveLength(1);
    expect(state.items[0].quantity).toBe(3);
    expect(state.items[0].totalPrice).toBe(300);
  });

  it('removes item from cart', () => {
    const { addItem, removeItem } = useCartStore.getState();
    addItem(mockProduct());
    removeItem('1');
    const state = useCartStore.getState();
    expect(state.items).toHaveLength(0);
    expect(state.itemCount).toBe(0);
  });

  it('updates quantity and recalculates totals', () => {
    const { addItem, updateQuantity } = useCartStore.getState();
    addItem(mockProduct(), 1);
    updateQuantity('1', 5);
    const state = useCartStore.getState();
    expect(state.items[0].quantity).toBe(5);
    expect(state.items[0].totalPrice).toBe(500);
    expect(state.subtotal).toBe(500);
  });

  it('removes item when quantity set to 0', () => {
    const { addItem, updateQuantity } = useCartStore.getState();
    addItem(mockProduct());
    updateQuantity('1', 0);
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('calculates shipping correctly (free from 500 MAD)', () => {
    const { addItem } = useCartStore.getState();
    // Below threshold — default fee until the city is known at checkout
    addItem(mockProduct({ price: 100 }), 1);
    expect(useCartStore.getState().shippingCost).toBe(DEFAULT_SHIPPING_FEE);

    // From the threshold — free
    addItem(mockProduct({ id: '2', price: 400 }), 1);
    expect(useCartStore.getState().subtotal).toBe(FREE_SHIPPING_THRESHOLD);
    expect(useCartStore.getState().shippingCost).toBe(0);
  });

  it('has no promo code discount', () => {
    const { addItem } = useCartStore.getState();
    addItem(mockProduct({ price: 200 }), 1);
    expect(useCartStore.getState().discount).toBe(0);
  });

  it('takes the 2nd item offer off the total, not off the free delivery threshold', () => {
    const { addItem } = useCartStore.getState();
    addItem(mockProduct({ price: 250, inSecondItemOffer: true }), 2);
    const state = useCartStore.getState();
    const discount = 500 * SECOND_ITEM_OFFER.percent / 100;
    expect(state.subtotal).toBe(FREE_SHIPPING_THRESHOLD);
    expect(state.discount).toBe(discount);
    expect(state.shippingCost).toBe(0);
    expect(state.total).toBe(500 - discount);
  });

  it('recomputes totals when a saved cart is restored (badge after reload)', () => {
    const item = {
      id: '1', productId: '1', product: mockProduct(), quantity: 2,
      selectedVariants: {}, unitPrice: 100, totalPrice: 200,
    };
    const restored = mergePersistedCart(
      { items: [item, { broken: true }], couponCode: 'REMO10' },
      useCartStore.getState(),
    );
    expect(restored.items).toHaveLength(1);
    expect(restored.itemCount).toBe(2);
    expect(restored.subtotal).toBe(200);
    expect(restored.discount).toBe(0);
    expect(restored.couponCode).toBeUndefined();
  });

  it('gives the 2nd item offer to a cart saved before the offer existed', () => {
    const saved = (id: string, slug: string) => ({
      id, productId: id, quantity: 1, selectedVariants: {}, unitPrice: 45, totalPrice: 45,
      product: mockProduct({ id, price: 45, category: { id: '9', slug, name: { fr: slug, ar: slug }, imageUrl: '' } }),
    });
    const restore = (...items: unknown[]) => mergePersistedCart({ items }, useCartStore.getState());
    const each = 45 * SECOND_ITEM_OFFER.percent / 100;
    expect(restore(saved('1', 'coques-iphone'), saved('2', 'verre-trempe'), saved('3', 'pochette-honor')).discount).toBe(each * 3);
    expect(restore(saved('1', 'coques-iphone'), saved('2', 'chargeurs-rapides')).discount).toBe(0);
  });

  it('refreshes the price and the offer of a product added again', () => {
    const { addItem } = useCartStore.getState();
    addItem(mockProduct({ price: 50 }));
    addItem(mockProduct({ price: 45, inSecondItemOffer: true }));
    const state = useCartStore.getState();
    expect(state.items).toHaveLength(1);
    expect(state.subtotal).toBe(90);
    expect(state.discount).toBe(90 * SECOND_ITEM_OFFER.percent / 100);
  });

  it('clears cart completely', () => {
    const { addItem, clearCart } = useCartStore.getState();
    addItem(mockProduct(), 3);
    clearCart();
    const state = useCartStore.getState();
    expect(state.items).toHaveLength(0);
    expect(state.subtotal).toBe(0);
    expect(state.total).toBe(0);
    expect(state.itemCount).toBe(0);
  });

  it('handles variant-based item IDs', () => {
    const { addItem } = useCartStore.getState();
    const product = mockProduct();
    addItem(product, 1, { color: 'red' });
    addItem(product, 1, { color: 'blue' });
    const state = useCartStore.getState();
    expect(state.items).toHaveLength(2); // Different variants = different items
  });
});
