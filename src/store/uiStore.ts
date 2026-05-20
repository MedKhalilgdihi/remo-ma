import { create } from 'zustand';
import type { ToastMessage } from '@/types';

interface UIState {
  // Toast notifications
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;

  // Search
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;

  // Locale overlay
  localeMenuOpen: boolean;
  setLocaleMenuOpen: (open: boolean) => void;
}

let toastCounter = 0;

export const useUIStore = create<UIState>((set) => ({
  toasts: [],

  addToast: (toast) => {
    const id = `toast-${++toastCounter}`;
    const duration = toast.duration ?? 3500;
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, duration);
  },

  removeToast: (id) => {
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
  },

  searchQuery: '',
  setSearchQuery: (q) => set({ searchQuery: q }),

  searchOpen: false,
  setSearchOpen: (open) => set({ searchOpen: open }),

  localeMenuOpen: false,
  setLocaleMenuOpen: (open) => set({ localeMenuOpen: open }),
}));
