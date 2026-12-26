'use client';

/**
 * CompareBar — sticky bottom bar showing products in comparison queue.
 * Visible when ≥1 product is queued. Max 4 products.
 * Links to /[locale]/compare for the full comparison table.
 */

import Image from 'next/image';
import Link from '@/components/ui/ShopLink';
import { X, GitCompareArrows } from 'lucide-react';
import { useLocale } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useCompareStore } from '@/store/compareStore';

export default function CompareBar() {
  const locale  = useLocale();
  const isRTL   = locale === 'ar';
  const items   = useCompareStore((s) => s.items);
  const remove  = useCompareStore((s) => s.remove);
  const clear   = useCompareStore((s) => s.clear);

  return (
    <AnimatePresence>
      {items.length > 0 && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0,  opacity: 1 }}
          exit={{ y: 80,    opacity: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 32 }}
          dir={isRTL ? 'rtl' : 'ltr'}
          className={cn(
            'fixed bottom-0 left-0 right-0 z-[90]',
            'bg-white border-t border-[var(--color-surface-border)]',
            'shadow-[0_-4px_24px_rgba(0,0,0,0.08)]',
            // sit above mobile nav (64px)
            'pb-[env(safe-area-inset-bottom,0px)]',
          )}
        >
          <div className="container-remo">
            <div className={cn('flex items-center gap-3 py-3', isRTL && 'flex-row-reverse')}>

              {/* Icon + label */}
              <div className={cn('flex items-center gap-2 flex-none', isRTL && 'flex-row-reverse')}>
                <GitCompareArrows size={18} strokeWidth={1.8} className="text-[var(--color-text-primary)]" />
                <span className="text-[12px] font-bold text-[var(--color-text-primary)] hidden sm:block">
                  {isRTL ? 'المقارنة' : 'Comparer'}
                </span>
                <span className="text-[11px] text-[var(--color-text-muted)] hidden sm:block">
                  {items.length}/4
                </span>
              </div>

              {/* Product thumbnails */}
              <div className={cn('flex-1 flex items-center gap-2', isRTL && 'flex-row-reverse')}>
                {items.map((product) => {
                  const img  = product.images[0]?.url;
                  const name = isRTL ? product.name.ar : product.name.fr;
                  return (
                    <div key={product.id} className="relative flex-none">
                      <div className="w-11 h-11 rounded-[var(--radius-md)] border border-[var(--color-surface-border)] bg-[var(--color-surface-warm)] overflow-hidden flex items-center justify-center">
                        {img ? (
                          <Image
              src={img} alt={name} width={44} height={44} quality={60} className="object-contain p-1" />
                        ) : (
                          <span className="text-lg">📦</span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(product.id)}
                        className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[var(--color-cta)] text-white flex items-center justify-center cursor-pointer"
                        title={isRTL ? 'إزالة' : 'Retirer'}
                      >
                        <X size={9} strokeWidth={2.5} />
                      </button>
                    </div>
                  );
                })}

                {/* Empty slots */}
                {Array.from({ length: 4 - items.length }).map((_, i) => (
                  <div
                    key={`empty-${i}`}
                    className="w-11 h-11 rounded-[var(--radius-md)] border-2 border-dashed border-[var(--color-surface-border)] flex items-center justify-center text-[var(--color-text-subtle)] text-[18px] flex-none"
                  >
                    +
                  </div>
                ))}
              </div>

              {/* CTAs */}
              <div className={cn('flex items-center gap-2 flex-none', isRTL && 'flex-row-reverse')}>
                <button
                  type="button"
                  onClick={clear}
                  className="text-[11.5px] text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors cursor-pointer"
                >
                  {isRTL ? 'مسح' : 'Effacer'}
                </button>
                <Link
                  href={`/${locale}/compare`}
                  className={cn(
                    'flex items-center gap-1.5 h-9 px-4 rounded-[var(--radius-md)]',
                    'bg-[var(--color-text-primary)] text-white',
                    'text-[12px] font-bold hover:opacity-90 transition-opacity',
                    items.length < 2 && 'opacity-40 pointer-events-none',
                    isRTL && 'flex-row-reverse',
                  )}
                >
                  <GitCompareArrows size={13} />
                  {isRTL ? 'قارن الآن' : 'Comparer'}
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
