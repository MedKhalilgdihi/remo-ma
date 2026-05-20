import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Cart, CartItem, Product } from '@/types';

interface CartState extends Cart {
  addItem: (product: Product, quantity?: number, variants?: Record<string, string>) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => void;
}

const SHIPPING_THRESHOLD = 500; // Free shipping above 500 MAD
const SHIPPING_COST = 39;

function computeTotals(items: CartItem[], couponCode?: string): Omit<Cart, 'items' | 'couponCode'> {
  const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
  const shippingCost = subtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const discount = couponCode === 'REMO10' ? Math.round(subtotal * 0.1) : 0;
  const total = subtotal + shippingCost - discount;
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return { subtotal, shippingCost, discount, total, itemCount };
}

const initialCart: Cart = {
  items: [],
  subtotal: 0,
  shippingCost: SHIPPING_COST,
  discount: 0,
  total: 0,
  itemCount: 0,
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      ...initialCart,

      addItem: (product, quantity = 1, selectedVariants = {}) => {
        const { items, couponCode } = get();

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
                  quantity: item.quantity + quantity,
                  totalPrice: (item.quantity + quantity) * item.unitPrice,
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

        set({ items: newItems, ...computeTotals(newItems, couponCode) });
      },

      removeItem: (itemId) => {
        const { items, couponCode } = get();
        const newItems = items.filter((i) => i.id !== itemId);
        set({ items: newItems, ...computeTotals(newItems, couponCode) });
      },

      updateQuantity: (itemId, quantity) => {
        const { items, couponCode } = get();
        if (quantity <= 0) {
          const newItems = items.filter((i) => i.id !== itemId);
          set({ items: newItems, ...computeTotals(newItems, couponCode) });
          return;
        }
        const newItems = items.map((item) =>
          item.id === itemId
            ? { ...item, quantity, totalPrice: item.unitPrice * quantity }
            : item
        );
        set({ items: newItems, ...computeTotals(newItems, couponCode) });
      },

      clearCart: () => set({ ...initialCart }),

      applyCoupon: (code) => {
        const { items } = get();
        set({ couponCode: code, ...computeTotals(items, code) });
      },
    }),
    {
      name: 'remo-cart',
      // Only persist the cart data, not the actions
      partialize: (state) => ({
        items: state.items,
        couponCode: state.couponCode,
      }),
    }
  )
);
