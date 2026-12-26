'use client';

/**
 * ToastContainer — global toast notification system.
 * Placed once in the root layout. Reads from useToastStore.
 *
 * Positions: bottom-right on desktop, bottom-center on mobile.
 * Types: cart (green), wishlist (pink), success, error, info.
 */

import { useEffect, useRef } from 'react';
import Link from '@/components/ui/ShopLink';
import { X, ShoppingBag, Heart, Check, AlertCircle, Info } from 'lucide-react';
import { useLocale } from 'next-intl';
import { cn } from '@/lib/utils';
import { useToastStore, type Toast } from '@/store/toastStore';

// ── Icon per type ─────────────────────────────────────────────────────────────

function ToastIcon({ type }: { type: Toast['type'] }) {
  const cls = 'flex-none';
  switch (type) {
    case 'cart':     return <ShoppingBag size={16} strokeWidth={2} className={cls} />;
    case 'wishlist': return <Heart       size={16} strokeWidth={2} className={cls} />;
    case 'success':  return <Check       size={16} strokeWidth={2} className={cls} />;
    case 'error':    return <AlertCircle size={16} strokeWidth={2} className={cls} />;
    default:         return <Info        size={16} strokeWidth={2} className={cls} />;
  }
}

const TYPE_COLORS: Record<Toast['type'], string> = {
  cart:     'bg-[#0f1a0a] border-[#2D9A60]/40 text-[#4ade80]',
  wishlist: 'bg-[#1a0a14] border-[#E63946]/30 text-[#f472b6]',
  success:  'bg-[#0f1a0a] border-[#2D9A60]/40 text-[#4ade80]',
  error:    'bg-[#1a0a0a] border-[#E63946]/40 text-[#f87171]',
  info:     'bg-[#0a111a] border-[#60a5fa]/30 text-[#60a5fa]',
};

// ── Single toast item ─────────────────────────────────────────────────────────

function ToastItem({ toast, isRTL }: { toast: Toast; isRTL: boolean }) {
  const remove    = useToastStore((s) => s.remove);
  const mounted   = useRef(false);

  useEffect(() => {
    mounted.current = true;
  }, []);

  const title = isRTL ? toast.titleAr : toast.titleFr;
  const desc  = isRTL ? toast.descAr  : toast.descFr;

  return (
    <div
      role="alert"
      aria-live="polite"
      dir={isRTL ? 'rtl' : 'ltr'}
      className={cn(
        'relative flex items-start gap-3 w-full max-w-[340px]',
        'px-4 py-3 rounded-[var(--radius-card)]',
        'border backdrop-blur-[16px]',
        'shadow-[0_8px_32px_rgba(0,0,0,0.45)]',
        'animate-[toastIn_0.32s_cubic-bezier(0.21,0.47,0.32,0.98)_forwards]',
        TYPE_COLORS[toast.type],
      )}
    >
      {/* Icon */}
      <div className="pt-[1px]">
        <ToastIcon type={toast.type} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-semibold text-white leading-snug">{title}</p>
        {desc && (
          <p className="text-[11.5px] text-white/50 mt-[2px] leading-snug">{desc}</p>
        )}
        {toast.action && (
          <Link
            href={toast.action.href}
            className="inline-flex items-center mt-2 text-[11.5px] font-bold text-white underline underline-offset-2 hover:no-underline"
          >
            {isRTL ? toast.action.labelAr : toast.action.labelFr}
          </Link>
        )}
      </div>

      {/* Close */}
      <button
        type="button"
        onClick={() => remove(toast.id)}
        className="flex-none p-0.5 text-white/30 hover:text-white/70 transition-colors"
        aria-label="Fermer"
      >
        <X size={13} strokeWidth={2} />
      </button>
    </div>
  );
}

// ── Container ─────────────────────────────────────────────────────────────────

export default function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts);
  const locale  = useLocale();
  const isRTL   = locale === 'ar';

  if (toasts.length === 0) return null;

  return (
    <div
      className={cn(
        'fixed z-[200] flex flex-col gap-2 pointer-events-none',
        // Desktop: bottom-right / bottom-left for RTL
        isRTL
          ? 'bottom-20 md:bottom-6 left-4 md:left-6 items-start'
          : 'bottom-20 md:bottom-6 right-4 md:right-6 items-end',
      )}
      aria-label="Notifications"
    >
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto">
          <ToastItem toast={t} isRTL={isRTL} />
        </div>
      ))}
    </div>
  );
}
