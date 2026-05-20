'use client';

/**
 * PurchaseToast — Social proof notification.
 *
 * Behaviour:
 *  • Appears every 9–14 seconds (random interval — feels organic, not scripted).
 *  • Each toast shows for 5 seconds then slides back out.
 *  • Cycles through a pool of realistic Moroccan purchase events.
 *  • Position: bottom-left (clear of mobile bottom nav on mobile via mb-20).
 *  • Animation: slide up from bottom-left, subtle blur on enter/exit.
 *
 * Design:
 *  • White card, 14px radius, soft shadow.
 *  • Left color accent strip (amber).
 *  • Product image placeholder (avatar initial).
 *  • "X vient d'acheter" copy — immediacy creates FOMO.
 *  • Small "Il y a quelques secondes" timestamp.
 */

import { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag } from 'lucide-react';

// ─── Data pool ────────────────────────────────────────────────────────────────

interface Purchase {
  name: string;
  city: string;
  product: string;
  color: string; // avatar bg
}

const PURCHASES: Purchase[] = [
  { name: 'Youssef', city: 'Casablanca',  product: 'iPhone 15 Pro',           color: '#1d4ed8' },
  { name: 'Fatima',  city: 'Rabat',       product: 'AirPods Pro 2',           color: '#7c3aed' },
  { name: 'Amine',   city: 'Marrakech',   product: 'Samsung Galaxy S24',      color: '#059669' },
  { name: 'Sara',    city: 'Fès',         product: 'Dyson V15 Detect',        color: '#dc2626' },
  { name: 'Omar',    city: 'Tanger',      product: 'iPad Air M2',             color: '#d97706' },
  { name: 'Nadia',   city: 'Agadir',      product: 'Nike Air Max 270',        color: '#0891b2' },
  { name: 'Karim',   city: 'Meknès',      product: 'MacBook Air M3',          color: '#65a30d' },
  { name: 'Leila',   city: 'Oujda',       product: 'Parfum YSL Black Opium',  color: '#9d174d' },
  { name: 'Hamza',   city: 'Salé',        product: 'PlayStation 5 Slim',      color: '#1e40af' },
  { name: 'Imane',   city: 'Tétouan',     product: 'Canon EOS R50',           color: '#b45309' },
];

const AR_PURCHASES: Purchase[] = [
  { name: 'يوسف',  city: 'الدار البيضاء', product: 'آيفون 15 برو',         color: '#1d4ed8' },
  { name: 'فاطمة', city: 'الرباط',        product: 'إيربودز برو 2',        color: '#7c3aed' },
  { name: 'أمين',  city: 'مراكش',         product: 'سامسونج جالكسي S24',   color: '#059669' },
  { name: 'سارة',  city: 'فاس',           product: 'دايسون V15',           color: '#dc2626' },
  { name: 'عمر',   city: 'طنجة',          product: 'آيباد إير M2',         color: '#d97706' },
];

// ─── Toast card ───────────────────────────────────────────────────────────────

interface ToastProps {
  purchase: Purchase;
  isRTL: boolean;
}

function Toast({ purchase, isRTL }: ToastProps) {
  const initial = purchase.name.charAt(0).toUpperCase();
  const ago     = isRTL ? 'منذ لحظات' : 'Il y a quelques secondes';
  const bought  = isRTL
    ? `اشترى ${purchase.product}`
    : `vient d'acheter ${purchase.product}`;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0,  scale: 1     }}
      exit={{    opacity: 0, y: 16, scale: 0.95  }}
      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
      className="relative flex items-center gap-3 w-[300px] bg-white rounded-[14px] shadow-[0_8px_32px_rgba(0,0,0,0.14)] p-3.5 overflow-hidden"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Left accent stripe */}
      <span
        className="absolute inset-y-0 left-0 w-[3px] rounded-l-[14px]"
        style={{ background: 'var(--color-accent)', opacity: 0.85 }}
        aria-hidden
      />

      {/* Avatar */}
      <div
        className="flex-none w-9 h-9 rounded-full flex items-center justify-center text-white text-[13px] font-bold leading-none flex-shrink-0"
        style={{ backgroundColor: purchase.color }}
        aria-hidden
      >
        {initial}
      </div>

      {/* Copy */}
      <div className="flex-1 min-w-0">
        <p className="text-[12.5px] font-semibold text-[var(--color-text-primary)] leading-[1.35] truncate">
          {purchase.name} <span className="font-normal text-[var(--color-text-muted)]">de</span> {purchase.city}
        </p>
        <p className="text-[11.5px] text-[var(--color-text-secondary)] leading-[1.4] line-clamp-1 mt-[1px]">
          {bought}
        </p>
        <p className="text-[10px] text-[var(--color-text-subtle)] mt-1 flex items-center gap-1">
          <ShoppingBag size={9} strokeWidth={2} />
          {ago}
        </p>
      </div>
    </motion.div>
  );
}

// ─── Controller ───────────────────────────────────────────────────────────────

interface PurchaseToastProps {
  locale?: string;
}

export default function PurchaseToast({ locale = 'fr' }: PurchaseToastProps) {
  const isRTL    = locale === 'ar';
  const pool     = isRTL ? AR_PURCHASES : PURCHASES;
  const [current, setCurrent] = useState<Purchase | null>(null);
  const [toastKey, setToastKey] = useState(0);
  // Use a ref for the index so intervals always read the latest value
  const indexRef = useRef(0);

  useEffect(() => {
    let dismissTimer: ReturnType<typeof setTimeout>;

    const show = () => {
      const pick = pool[indexRef.current % pool.length];
      indexRef.current += 1;
      setToastKey(k => k + 1);
      setCurrent(pick);
      // Auto-dismiss after 5 seconds
      dismissTimer = setTimeout(() => setCurrent(null), 5000);
    };

    // First toast: 4–7s after load (feels organic)
    const firstDelay = 4000 + Math.random() * 3000;
    const firstTimer = setTimeout(() => {
      show();
      // Subsequent toasts: every 9–14s
      const interval = setInterval(show, 9000 + Math.random() * 5000);
      return () => clearInterval(interval);
    }, firstDelay);

    return () => {
      clearTimeout(firstTimer);
      clearTimeout(dismissTimer);
    };
  }, [pool]);

  return (
    <div
      className="fixed bottom-24 left-4 z-40 md:bottom-6 md:left-5"
      aria-live="polite"
      aria-atomic="true"
    >
      <AnimatePresence mode="wait">
        {current && (
          <Toast
            key={toastKey}
            purchase={current}
            isRTL={isRTL}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
