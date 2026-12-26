'use client';

import { useState, useMemo } from 'react';
import Link from '@/components/ui/ShopLink';
import { useLocale } from 'next-intl';
import { Tag, Flame, Clock, ArrowRight, SlidersHorizontal } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import ProductCard from '@/components/product/ProductCard';
import type { Product } from '@/types';

type SortKey = 'discount' | 'price_asc' | 'price_desc' | 'popular';

const SORT_OPTIONS: { key: SortKey; labelFr: string; labelAr: string }[] = [
  { key: 'discount',   labelFr: 'Meilleure remise',    labelAr: 'أكبر تخفيض' },
  { key: 'price_asc',  labelFr: 'Prix croissant',      labelAr: 'السعر: الأقل' },
  { key: 'price_desc', labelFr: 'Prix décroissant',    labelAr: 'السعر: الأعلى' },
  { key: 'popular',    labelFr: 'Les plus populaires', labelAr: 'الأكثر مبيعاً' },
];

function discountPct(p: Product): number {
  if (!p.originalPrice || p.originalPrice <= p.price) return 0;
  return Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100);
}

export default function DealsClient({ products }: { products: Product[] }) {
  const locale = useLocale();
  const isRTL  = locale === 'ar';

  const [sort, setSort]     = useState<SortKey>('discount');
  const [minPct, setMinPct] = useState(0); // min discount % filter

  const sorted = useMemo(() => {
    let list = products.filter((p) => discountPct(p) >= minPct);
    switch (sort) {
      case 'discount':   list = [...list].sort((a, b) => discountPct(b) - discountPct(a)); break;
      case 'price_asc':  list = [...list].sort((a, b) => a.price - b.price); break;
      case 'price_desc': list = [...list].sort((a, b) => b.price - a.price); break;
      case 'popular':    list = [...list].sort((a, b) => (b.reviewCount ?? 0) - (a.reviewCount ?? 0)); break;
    }
    return list;
  }, [products, sort, minPct]);

  /* ── Stats ── */
  const maxDiscount = useMemo(
    () => Math.max(...products.map(discountPct), 0),
    [products]
  );
  const avgDiscount = useMemo(() => {
    const discounts = products.map(discountPct).filter((d) => d > 0);
    return discounts.length ? Math.round(discounts.reduce((a, b) => a + b, 0) / discounts.length) : 0;
  }, [products]);

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="container-remo py-8 min-h-[60vh]">

      {/* ── Hero banner ── */}
      <div className="relative rounded-[var(--radius-lg)] overflow-hidden bg-gradient-to-br from-[var(--color-cta)] to-[#1F1F1F] text-white mb-8 px-6 py-8 md:px-10 md:py-10">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10 pointer-events-none select-none flex items-center justify-end pe-8 text-[120px]">
          🔥
        </div>

        <div className={cn('relative flex flex-col gap-3', isRTL && 'text-right')}>
          <div className={cn('flex items-center gap-2', isRTL && 'flex-row-reverse')}>
            <Flame size={20} className="text-[var(--color-gold)]" />
            <span className="text-[11.5px] font-bold uppercase tracking-[0.15em] text-[var(--color-gold)]">
              {isRTL ? 'عروض محدودة' : 'Offres limitées'}
            </span>
          </div>
          <h1 className="text-[length:var(--text-section-xl)] md:text-[clamp(2rem,4vw,2.5rem)] font-black tracking-tight leading-tight">
            {isRTL ? 'العروض والتخفيضات' : 'Offres & Promotions'}
          </h1>
          <p className="text-[13.5px] text-white/60 max-w-[400px]">
            {isRTL
              ? `${products.length} منتج بأسعار مخفضة — وفر حتى ${maxDiscount}%`
              : `${products.length} produits en promotion — économisez jusqu'à ${maxDiscount}%`}
          </p>

          {/* Stats pills */}
          <div className={cn('flex flex-wrap gap-2 mt-2', isRTL && 'flex-row-reverse')}>
            {[
              { icon: '🏷️', labelFr: `${products.length} offres actives`, labelAr: `${products.length} عرض نشط` },
              { icon: '📉', labelFr: `Jusqu'à -${maxDiscount}%`, labelAr: `حتى ${maxDiscount}%-` },
              { icon: '⭐', labelFr: `Remise moy. ${avgDiscount}%`, labelAr: `متوسط خصم ${avgDiscount}%` },
            ].map((stat, i) => (
              <div key={i} className="flex items-center gap-1.5 bg-white/10 backdrop-blur-sm rounded-full px-3 py-1.5">
                <span>{stat.icon}</span>
                <span className="text-[11.5px] font-semibold">
                  {isRTL ? stat.labelAr : stat.labelFr}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Filters bar ── */}
      <div className={cn('flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-6', isRTL && 'sm:flex-row-reverse')}>

        {/* Sort */}
        <div className={cn('flex items-center gap-2 flex-wrap', isRTL && 'flex-row-reverse')}>
          <SlidersHorizontal size={15} className="text-[var(--color-text-muted)] flex-none" />
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setSort(opt.key)}
              className={cn(
                'h-8 px-3 rounded-lg text-[12px] font-semibold transition-all cursor-pointer',
                sort === opt.key
                  ? 'bg-[var(--color-text-primary)] text-white'
                  : 'bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-border)]',
              )}
            >
              {isRTL ? opt.labelAr : opt.labelFr}
            </button>
          ))}
        </div>

        {/* Min discount filter */}
        <div className={cn('flex items-center gap-2 ms-auto', isRTL && 'flex-row-reverse')}>
          <Tag size={14} className="text-[var(--color-text-muted)]" />
          <span className="text-[12px] text-[var(--color-text-muted)]">
            {isRTL ? 'التخفيض من:' : 'Remise min:'}
          </span>
          {[0, 10, 20, 30, 50].map((pct) => (
            <button
              key={pct}
              type="button"
              onClick={() => setMinPct(pct)}
              className={cn(
                'h-7 px-2.5 rounded-lg text-[11.5px] font-bold transition-all cursor-pointer',
                minPct === pct
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-border)]',
              )}
            >
              {pct === 0 ? (isRTL ? 'الكل' : 'Tout') : `-${pct}%+`}
            </button>
          ))}
        </div>
      </div>

      {/* ── Results count ── */}
      <p className={cn('text-[12.5px] text-[var(--color-text-muted)] mb-5', isRTL && 'text-right')}>
        {isRTL ? `${sorted.length} منتج` : `${sorted.length} produit${sorted.length > 1 ? 's' : ''}`}
      </p>

      {/* ── Grid ── */}
      {sorted.length === 0 ? (
        <div className="flex flex-col items-center py-20 gap-4">
          <Clock size={40} strokeWidth={1.2} className="text-[var(--color-surface-border)]" />
          <p className="text-[14px] text-[var(--color-text-muted)] text-center">
            {isRTL ? 'لا توجد عروض بهذا التخفيض حالياً' : 'Aucune offre avec cette remise pour le moment'}
          </p>
          <button
            type="button"
            onClick={() => setMinPct(0)}
            className="text-[12.5px] text-[var(--color-text-primary)] font-semibold underline underline-offset-2 cursor-pointer"
          >
            {isRTL ? 'إظهار كل العروض' : 'Voir toutes les offres'}
          </button>
        </div>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
        >
          {sorted.map((product, i) => (
            <motion.div
              key={product.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.03, 0.3) }}
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* ── CTA bottom ── */}
      {sorted.length > 0 && (
        <div className="flex justify-center mt-12">
          <Link
            href={`/${locale}`}
            className={cn(
              'inline-flex items-center gap-2 h-11 px-6 rounded-[var(--radius-md)]',
              'border border-[var(--color-surface-border)]',
              'text-[13px] font-semibold text-[var(--color-text-secondary)]',
              'hover:border-[var(--color-text-primary)] hover:text-[var(--color-text-primary)]',
              'transition-colors',
              isRTL && 'flex-row-reverse',
            )}
          >
            {isRTL ? 'تصفح كل المنتجات' : 'Voir tous les produits'}
            <ArrowRight size={14} className={isRTL ? 'rotate-180' : ''} />
          </Link>
        </div>
      )}
    </div>
  );
}
