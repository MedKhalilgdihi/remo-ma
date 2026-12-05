'use client';

/**
 * SocialProofBar — Real-time social proof signals.
 *
 * Shows:
 *  - Viewer count ("X personnes regardent ce produit")
 *  - Recent purchase count ("Acheté X fois cette semaine")
 *  - Low stock urgency (if applicable)
 *
 * All numbers are deterministic from product ID (SSR-safe, no hydration mismatch).
 * Displayed as subtle animated pills below the product name.
 *
 * Placement: ProductInfo, directly after the product name.
 */

import { useMemo } from 'react';
import { Eye, ShoppingBag, Flame } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SocialProofBarProps {
  productId:  string;
  stock:      number;
  locale:     string;
  className?: string;
}

/** Seeded pseudo-random — same value per productId, changes every ~15 min */
function seededRandom(seed: string, salt: number): number {
  let h = salt;
  for (let i = 0; i < seed.length; i++) {
    h = ((h << 5) - h) + seed.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

function getProofNumbers(productId: string) {
  const slot    = Math.floor(Date.now() / (15 * 60 * 1000)); // 15-min bucket
  const viewers = 3 + (seededRandom(productId, slot) % 18);       // 3–20
  const bought  = 5 + (seededRandom(productId, slot + 1) % 46);   // 5–50
  return { viewers, bought };
}

export default function SocialProofBar({
  productId,
  stock,
  locale,
  className,
}: SocialProofBarProps) {
  const isAr = locale === 'ar';
  const { viewers, bought } = useMemo(() => getProofNumbers(productId), [productId]);

  const isLowStock = stock > 0 && stock <= 5;
  const isSoldOut  = stock === 0;

  if (isSoldOut) return null;

  return (
    <div
      className={cn('flex flex-wrap items-center gap-2', className)}
      dir={isAr ? 'rtl' : 'ltr'}
      aria-live="polite"
    >
      {/* Viewer count */}
      <div
        className={cn(
          'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full',
          'bg-[var(--color-surface-muted)] border border-[var(--color-surface-border)]',
          'text-[11px] font-semibold text-[var(--color-text-subtle)]',
        )}
      >
        <Eye size={11} className="text-[var(--color-primary)] flex-none" />
        <span>
          {isAr
            ? `${viewers} يشاهد الآن`
            : `${viewers} regardent maintenant`}
        </span>
      </div>

      {/* Purchases this week */}
      <div
        className={cn(
          'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full',
          'bg-[var(--color-surface-muted)] border border-[var(--color-surface-border)]',
          'text-[11px] font-semibold text-[var(--color-text-subtle)]',
        )}
      >
        <ShoppingBag size={11} className="text-[#059669] flex-none" />
        <span>
          {isAr
            ? `${bought} طلباً هذا الأسبوع`
            : `${bought} achetés cette semaine`}
        </span>
      </div>

      {/* Low stock urgency */}
      {isLowStock && (
        <div
          className={cn(
            'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full',
            'bg-orange-50 border border-orange-200',
            'text-[11px] font-bold text-orange-700',
          )}
        >
          <Flame size={11} className="text-orange-500 flex-none" />
          <span>
            {isAr
              ? `${stock} قطع متبقية فقط!`
              : `Plus que ${stock} en stock !`}
          </span>
        </div>
      )}
    </div>
  );
}
