'use client';

/**
 * TabbedProductSection — Three discovery modes in one section.
 * Optimized: no AnimatePresence, CSS transitions for tab content.
 * Layout underline uses CSS transition instead of Framer Motion layoutId.
 */

import { useState, useRef, useEffect } from 'react';
import { useLocale } from 'next-intl';
import { cn } from '@/lib/utils';
import { SectionShell, ViewAllLink } from '@/components/ui/commerce';
import { DS } from '@/lib/ds';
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
  selections:   Product[];
  bestSellers:  Product[];
  newArrivals:  Product[];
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

  // All hooks declared unconditionally before any early return
  const [active, setActive]       = useState(0);
  const [visible, setVisible]     = useState(0);
  const tabRefs                   = useRef<(HTMLButtonElement | null)[]>([]);
  const [underline, setUnderline] = useState({ left: 0, width: 0 });

  useEffect(() => {
    const el = tabRefs.current[active];
    if (el) {
      const parent     = el.parentElement;
      const parentLeft = parent?.getBoundingClientRect().left ?? 0;
      const rect       = el.getBoundingClientRect();
      setUnderline({ left: rect.left - parentLeft + 16, width: rect.width - 32 });
    }
  }, [active]);

  // Derived data — not hooks, safe to compute after hook block
  const tabs: Tab[] = [
    { id: 'selections',  labelFr: 'Nos sélections',    labelAr: 'مختاراتنا',     products: selections,  href: `/${locale}/deals` },
    { id: 'bestsellers', labelFr: 'Meilleures ventes', labelAr: 'الأكثر مبيعاً', products: bestSellers, href: `/${locale}/deals` },
    { id: 'new',         labelFr: 'Nouveautés',        labelAr: 'وصل حديثاً',    products: newArrivals, href: `/${locale}` },
  ].filter(t => t.products.length > 0);

  if (tabs.length === 0) return null;

  const current = tabs[active] ?? tabs[0];

  const handleTabChange = (i: number) => {
    setActive(i);
    setVisible(i);
  };

  return (
    <SectionShell tier="base" bg="white" label={isRTL ? 'منتجاتنا' : 'Nos produits'} className={className}>
      <div className={cn('flex items-end justify-between gap-4 mb-0', isRTL && 'flex-row-reverse')}>
        <div
          className={cn('flex items-center overflow-x-auto scroll-hide relative', isRTL && 'flex-row-reverse')}
          role="tablist"
          aria-label={isRTL ? 'تصفية المنتجات' : 'Filtrer les produits'}
        >
          {tabs.map((tab, i) => (
            <button
              key={tab.id}
              ref={el => { tabRefs.current[i] = el; }}
              role="tab"
              aria-selected={i === active}
              onClick={() => handleTabChange(i)}
              className={cn(
                'relative shrink-0 px-4 py-3 text-[13.5px] font-semibold whitespace-nowrap',
                'transition-colors duration-200 outline-none',
                'focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]',
                i === active
                  ? 'text-[var(--color-text-primary)]'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]',
              )}
            >
              {isRTL ? tab.labelAr : tab.labelFr}
            </button>
          ))}
          <span
            aria-hidden="true"
            className="absolute bottom-0 h-[2px] rounded-full bg-[var(--color-text-primary)] transition-all duration-250 ease-out pointer-events-none"
            style={{ left: underline.left, width: underline.width }}
          />
        </div>
        <div className="pb-3">
          <ViewAllLink href={current.href} locale={locale} isRTL={isRTL} />
        </div>
      </div>

      <div className={DS.divider.base} />

      <div className="mt-5 relative">
        {tabs.map((tab, i) => (
          <div
            key={tab.id}
            className={cn(
              'transition-opacity duration-200',
              i === visible ? 'opacity-100' : 'opacity-0 absolute inset-0 pointer-events-none',
            )}
            aria-hidden={i !== active}
          >
            <ProductRail
              products={tab.products}
              alwaysShowDiscount={tab.id === 'selections'}
              showRank={tab.id === 'bestsellers'}
            />
          </div>
        ))}
      </div>
    </SectionShell>
  );
}
