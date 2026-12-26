import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Cart, CartItem, Product } from '@/types';
import { DEFAULT_SHIPPING_FEE, qualifiesForFreeShipping } from '@/lib/geo/facts';
import { cartSecondItemOffer, isOfferCategory } from '@/lib/offers/second-item';
import { trackAddToCart, trackRemoveFromCart } from '@/lib/analytics';

interface CartState extends Cart {
  addItem: (product: Product, quantity?: number, variants?: Record<string, string>) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
}

/**
 * Totals derived from the items. The exact delivery fee depends on the city,
 * which is only known at checkout (orderShippingFee in lib/geo/facts.ts):
 * here shippingCost is 0 once free delivery is reached, the default fee
 * otherwise. Free delivery looks at the subtotal before the discount.
 * discount is the "2nd item" offer, which /api/orders applies too. No coupon:
 * the site has no promo codes (removed 2026-12-13, the old client-only
 * "REMO10" was never checked by WooCommerce).
 */
function computeTotals(items: CartItem[]): Omit<Cart, 'items' | 'couponCode'> {
  const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
  const shippingCost = items.length === 0 || qualifiesForFreeShipping(subtotal) ? 0 : DEFAULT_SHIPPING_FEE;
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const { discount } = cartSecondItemOffer(items);

  return { subtotal, shippingCost, discount, total: subtotal - discount + shippingCost, itemCount };
}

const initialCart: Cart = {
  items: [],
  subtotal: 0,
  shippingCost: 0,
  discount: 0,
  total: 0,
  itemCount: 0,
};

/**
 * A cart saved before the "2nd item" offer went live has no offer flag, so the
 * cart showed no discount while the order got it: read it from the category.
 */
function withOfferFlag(product: Product): Product {
  return product.inSecondItemOffer === undefined && product.category && isOfferCategory([product.category.slug])
    ? { ...product, inSecondItemOffer: true }
    : product;
}

/** Keeps only well-formed items from a persisted (possibly old) cart. */
function sanitizeItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (i): i is CartItem =>
      !!i && typeof i === 'object' &&
      typeof (i as CartItem).id === 'string' &&
      typeof (i as CartItem).quantity === 'number' && (i as CartItem).quantity > 0 &&
      typeof (i as CartItem).unitPrice === 'number' &&
      !!(i as CartItem).product,
  ).map(i => ({ ...i, product: withOfferFlag(i.product), totalPrice: i.unitPrice * i.quantity }));
}

/** Restores a saved cart and derives its totals again (exported for tests). */
export function mergePersistedCart<T extends Cart>(persisted: unknown, current: T): T {
  const items = sanitizeItems((persisted as Partial<Cart> | undefined)?.items);
  return { ...current, items, couponCode: undefined, ...computeTotals(items) };
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      ...initialCart,

      addItem: (product, quantity = 1, selectedVariants = {}) => {
        const { items } = get();

        // Build a unique item id based on product + variant selection
        const variantKey = Object.values(selectedVariants).sort().join('-');
        const itemId = variantKey ? `${product.id}-${variantKey}` : product.id;

        const existingIndex = items.findIndex((i) => i.id === itemId);
        let newItems: CartItem[];

        if (existingIndex >= 0) {
          newItems = items.map((item, idx) =>
            idx === existingIndex
              ? {
                  ...item,
                  // The product as the shop shows it now: a saved cart may hold an
                  // old price, or a product from before the 2nd item offer.
                  product,
                  unitPrice: product.price,
                  quantity: item.quantity + quantity,
                  totalPrice: (item.quantity + quantity) * product.price,
                }
              : item
          );
        } else {
          const unitPrice = product.price;
          const newItem: CartItem = {
            id: itemId,
            productId: product.id,
            product,
            quantity,
            selectedVariants,
            unitPrice,
            totalPrice: unitPrice * quantity,
          };
          newItems = [...items, newItem];
        }

        set({ items: newItems, ...computeTotals(newItems) });

        // Measured here, not in the buttons: every way to add a product counts.
        const added = newItems.find((i) => i.id === itemId);
        if (added) trackAddToCart(added, quantity);
      },

      removeItem: (itemId) => {
        const { items } = get();
        const removed  = items.find((i) => i.id === itemId);
        const newItems = items.filter((i) => i.id !== itemId);
        set({ items: newItems, ...computeTotals(newItems) });
        if (removed) trackRemoveFromCart(removed, removed.quantity);
      },

      updateQuantity: (itemId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(itemId);
          return;
        }
        const { items } = get();
        const before = items.find((i) => i.id === itemId);
        const newItems = items.map((item) =>
          item.id === itemId
            ? { ...item, quantity, totalPrice: item.unitPrice * quantity }
            : item
        );
        set({ items: newItems, ...computeTotals(newItems) });

        if (!before) return;
        const change = quantity - before.quantity;
        if (change > 0) trackAddToCart(before, change);
        if (change < 0) trackRemoveFromCart(before, -change);
      },

      clearCart: () => set({ ...initialCart, couponCode: undefined }),
    }),
    {
      name: 'remo-cart',
      // Only the items are stored; totals are derived again on load.
      partialize: (state) => ({ items: state.items }),
      // Without this, itemCount/subtotal stayed at 0 after a page reload
      // (only items were restored), so the cart badges showed an empty cart.
      merge: mergePersistedCart,
    }
  )
);
