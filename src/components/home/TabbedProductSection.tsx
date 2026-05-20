'use client';

/**
 * TabbedProductSection — Waterdrop-style tab navigation
 *
 * Three discovery modes in one section:
 *   • Nos sélections   (curated best)
 *   • Meilleures ventes (data-driven)
 *   • Nouveautés        (fresh drops)
 *
 * Tab bar is minimal — underline active, muted inactive.
 * Content fades between tabs.
 */

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useLocale } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import ProductRail from './ProductRail';
import type { Product } from '@/types';

interface Tab {
  id:       string;
  labelFr:  string;
  labelAr:  string;
  products: Product[];
  href:     string;
}

interface TabbedProductSectionProps {
  selections:   Product[];  // curated / best sellers
  bestSellers:  Product[];  // top by sales
  newArrivals:  Product[];  // recent additions
  className?:   string;
}

export default function TabbedProductSection({
  selections,
  bestSellers,
  newArrivals,
  className,
}: TabbedProductSectionProps) {
  const locale = useLocale();
  const isRTL  = locale === 'ar';
  const [active, setActive] = useState(0);

  const tabs: Tab[] = [
    {
      id:       'selections',
      labelFr:  'Nos sélections',
      labelAr:  'مختاراتنا',
      products: selections,
      href:     `/${locale}/meilleures-ventes`,
    },
    {
      id:       'bestsellers',
      labelFr:  'Meilleures ventes',
      labelAr:  'الأكثر مبيعاً',
      products: bestSellers,
      href:     `/${locale}/meilleures-ventes`,
    },
    {
      id:       'new',
      labelFr:  'Nouveautés',
      labelAr:  'وصل حديثاً',
      products: newArrivals,
      href:     `/${locale}/nouveautes`,
    },
  ].filter(t => t.products.length > 0);

  if (tabs.length === 0) return null;

  const current = tabs[active] ?? tabs[0];

  return (
    <section
      className={cn('section-pad', className)}
      style={{ backgroundColor: '#FFFFFF' }}
      aria-label={isRTL ? 'منتجاتنا' : 'Nos produits'}
    >
      {/* ── Tab header row ── */}
      <div className="container-remo" style={{ marginBottom: '2rem' }}>
        <div
          className={cn(
            'flex items-end justify-between gap-4',
            isRTL && 'flex-row-reverse',
          )}
        >
          {/* Tab buttons */}
          <div
            className={cn(
              'flex items-center gap-0 overflow-x-auto scroll-hide',
              isRTL && 'flex-row-reverse',
            )}
            role="tablist"
            aria-label={isRTL ? 'تصفية المنتجات' : 'Filtrer les produits'}
          >
            {tabs.map((tab, i) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={i === active}
                onClick={() => setActive(i)}
                className={cn(
                  'relative shrink-0 px-4 py-2.5 text-[13.5px] font-semibold',
                  'transition-colors duration-200 whitespace-nowrap',
                  'outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]',
                  i === active
                    ? 'text-[var(--color-text-primary)]'
                    : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]',
                )}
              >
                {isRTL ? tab.labelAr : tab.labelFr}
                {/* Active underline */}
                {i === active && (
                  <motion.span
                    layoutId="tab-underline"
                    className="absolute bottom-0 left-4 right-4 h-[2px] rounded-full bg-[var(--color-text-primary)]"
                    transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                  />
                )}
              </button>
            ))}
          </div>

          {/* View all link */}
          <Link
            href={current.href}
            className={cn(
              'shrink-0 inline-flex items-center gap-1.5',
              'text-[11px] font-semibold uppercase tracking-[0.08em]',
              'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]',
              'transition-colors duration-200',
              isRTL && 'flex-row-reverse',
            )}
          >
            {isRTL ? 'عرض الكل' : 'Voir tout'}
            <ArrowRight size={11} strokeWidth={2.5} className={cn(isRTL && 'rotate-180')} />
          </Link>
        </div>

        {/* Divider under tabs */}
        <div
          className="mt-0 h-px"
          style={{ background: 'var(--color-surface-border)' }}
        />
      </div>

      {/* ── Tab content — animated ── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.28, ease: [0.21, 0.47, 0.32, 0.98] }}
        >
          <ProductRail
            products={current.products}
            alwaysShowDiscount={current.id === 'selections'}
            showRank={current.id === 'bestsellers'}
          />
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
