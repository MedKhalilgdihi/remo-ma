'use client';

/**
 * PurchaseToast — Social proof notification.
 * Optimized: CSS animations replace Framer Motion spring physics.
 * setInterval deferred to 4-7s after load (no first-paint impact).
 *
 * Behaviour:
 *  • Appears every 9–14 seconds (random interval — feels organic).
 *  • Each toast shows for 5 seconds then slides back out.
 *  • Cycles through realistic Moroccan purchase events.
 */

import { useState, useEffect, useRef } from 'react';
import { ShoppingBag } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Purchase {
  name: string;
  city: string;
  product: string;
  color: string;
}

const PURCHASES: Purchase[] = [
  { name: 'Youssef', city: 'Casablanca',  product: 'iPhone 15 Pro',          color: '#1d4ed8' },
  { name: 'Fatima',  city: 'Rabat',       product: 'AirPods Pro 2',          color: '#7c3aed' },
  { name: 'Amine',   city: 'Marrakech',   product: 'Samsung Galaxy S24',     color: '#059669' },
  { name: 'Sara',    city: 'Fès',         product: 'Dyson V15 Detect',       color: '#dc2626' },
  { name: 'Omar',    city: 'Tanger',      product: 'iPad Air M2',            color: '#d97706' },
  { name: 'Nadia',   city: 'Agadir',      product: 'Nike Air Max 270',       color: '#0891b2' },
  { name: 'Karim',   city: 'Meknès',      product: 'MacBook Air M3',         color: '#65a30d' },
  { name: 'Leila',   city: 'Oujda',       product: 'Parfum YSL Black Opium', color: '#9d174d' },
  { name: 'Hamza',   city: 'Salé',        product: 'PlayStation 5 Slim',     color: '#1e40af' },
  { name: 'Imane',   city: 'Tétouan',     product: 'Canon EOS R50',          color: '#b45309' },
];

const AR_PURCHASES: Purchase[] = [
  { name: 'يوسف',  city: 'الدار البيضاء', product: 'آيفون 15 برو',       color: '#1d4ed8' },
  { name: 'فاطمة', city: 'الرباط',        product: 'إيربودز برو 2',      color: '#7c3aed' },
  { name: 'أمين',  city: 'مراكش',         product: 'سامسونج جالكسي S24', color: '#059669' },
  { name: 'سارة',  city: 'فاس',           product: 'دايسون V15',         color: '#dc2626' },
  { name: 'عمر',   city: 'طنجة',          product: 'آيباد إير M2',       color: '#d97706' },
];

interface ToastProps {
  purchase: Purchase;
  isRTL: boolean;
  visible: boolean;
}

function Toast({ purchase, isRTL, visible }: ToastProps) {
  const initial = purchase.name.charAt(0).toUpperCase();
  const ago     = isRTL ? 'منذ لحظات' : 'Il y a quelques secondes';
  const bought  = isRTL
    ? `اشترى ${purchase.product}`
    : `vient d'acheter ${purchase.product}`;

  return (
    <div
      className={cn(
        'relative flex items-center gap-3 w-[300px] bg-white',
        'rounded-[var(--radius-card)] shadow-[0_8px_32px_rgba(0,0,0,0.14)]',
        'p-3.5 overflow-hidden',
        visible ? 'purchase-toast-in' : 'purchase-toast-out',
      )}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <span
        className="absolute inset-y-0 left-0 w-[3px] rounded-l-[14px]"
        style={{ background: 'var(--color-accent)', opacity: 0.85 }}
        aria-hidden="true"
      />
      <div
        className="flex-none w-9 h-9 rounded-full flex items-center justify-center text-white text-[13px] font-bold leading-none"
        style={{ backgroundColor: purchase.color }}
        aria-hidden="true"
      >
        {initial}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[12.5px] font-semibold text-[var(--color-text-primary)] leading-[1.35] truncate">
          {purchase.name}{' '}
          <span className="font-normal text-[var(--color-text-muted)]">
            {isRTL ? 'من' : 'de'}
          </span>{' '}
          {purchase.city}
        </p>
        <p className="text-[11.5px] text-[var(--color-text-secondary)] leading-[1.4] line-clamp-1 mt-[1px]">
          {bought}
        </p>
        <p className="text-[10px] text-[var(--color-text-subtle)] mt-1 flex items-center gap-1">
          <ShoppingBag size={9} strokeWidth={2} />
          {ago}
        </p>
      </div>
    </div>
  );
}

interface PurchaseToastProps {
  locale?: string;
}

export default function PurchaseToast({ locale = 'fr' }: PurchaseToastProps) {
  const isRTL    = locale === 'ar';
  const pool     = isRTL ? AR_PURCHASES : PURCHASES;
  const indexRef = useRef(0);
  const [entry, setEntry] = useState<{ purchase: Purchase; key: number; visible: boolean } | null>(null);

  useEffect(() => {
    let dismissTimer: ReturnType<typeof setTimeout>;
    let intervalTimer: ReturnType<typeof setInterval>;

    const show = () => {
      const purchase = pool[indexRef.current % pool.length];
      indexRef.current += 1;
      const key = Date.now();
      setEntry({ purchase, key, visible: true });
      dismissTimer = setTimeout(() => {
        setEntry(prev => prev ? { ...prev, visible: false } : null);
        // Remove from DOM after CSS exit animation (300ms)
        setTimeout(() => setEntry(null), 350);
      }, 5000);
    };

    // Deferred first show: 4–7s after load (zero first-paint impact)
    const firstDelay = 4000 + Math.random() * 3000;
    const firstTimer = setTimeout(() => {
      show();
      intervalTimer = setInterval(show, 9000 + Math.random() * 5000);
    }, firstDelay);

    return () => {
      clearTimeout(firstTimer);
      clearTimeout(dismissTimer);
      clearInterval(intervalTimer);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!entry) return null;

  return (
    <div
      className="fixed bottom-24 left-4 z-40 md:bottom-6 md:left-5"
      aria-live="polite"
      aria-atomic="true"
    >
      <Toast
        key={entry.key}
        purchase={entry.purchase}
        isRTL={isRTL}
        visible={entry.visible}
      />
    </div>
  );
}
