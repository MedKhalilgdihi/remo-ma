import { create } from 'zustand';

export type ToastType = 'cart' | 'wishlist' | 'success' | 'error' | 'info';

export interface Toast {
  id:      string;
  type:    ToastType;
  titleFr: string;
  titleAr: string;
  descFr?: string;
  descAr?: string;
  action?: {
    labelFr: string;
    labelAr: string;
    href:    string;
  };
  duration?: number; // ms, default 3500
}

interface ToastState {
  toasts: Toast[];
  push:   (t: Omit<Toast, 'id'>) => void;
  remove: (id: string) => void;
  clear:  () => void;
}

let counter = 0;

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],

  push: (t) => {
    const id = String(++counter);
    set((s) => ({ toasts: [...s.toasts, { ...t, id }] }));
    // Auto-remove after duration
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) }));
    }, t.duration ?? 3500);
  },

  remove: (id) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),

  clear: () => set({ toasts: [] }),
}));
