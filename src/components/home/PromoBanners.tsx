/**
 * PromoBanners -- "Nos offres du moment" style promo grid.
 * Asymmetric layout: [ Large ] [ Small top ] [ Large ]
 *                              [ Small bot ]
 * Uses category images (WooCommerce or Gemini-generated fallback).
 */

import Image from 'next/image';
import Link from '@/components/ui/ShopLink';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Category } from '@/types';
import { SectionShell } from '@/components/ui/commerce';

interface PromoBannersProps {
  locale:     string;
  categories: Category[];
  className?: string;
}

const PROMO_LABELS = [
  { fr: "Jusqu'a -50%", ar: 'حتى -50%', color: 'var(--color-primary)' },
  { fr: "Jusqu'a -40%", ar: 'حتى -40%', color: 'var(--color-success)' },
  { fr: "Jusqu'a -35%", ar: 'حتى -35%', color: '#0f3460' },
  { fr: "Jusqu'a -45%", ar: 'حتى -45%', color: '#C07828' },
];

const GRADIENTS = [
  'linear-gradient(145deg, #0c1a3d 0%, #1a3366 100%)',
  'linear-gradient(145deg, #003318 0%, #005228 100%)',
  'linear-gradient(145deg, #1a0828 0%, #3d1060 100%)',
  'linear-gradient(145deg, #2d1a00 0%, #4a2e00 100%)',
];

interface BannerCardProps {
  category: Category;
  index:    number;
  locale:   string;
  isRTL:    boolean;
  size:     'large' | 'small';
}

function BannerCard({ category, index, locale, isRTL, size }: BannerCardProps) {
  const name  = isRTL ? category.name.ar : category.name.fr;
  const promo = PROMO_LABELS[index % PROMO_LABELS.length];
  const href  = `/${locale}/category/${category.slug}`;
  const label = isRTL ? promo.ar : promo.fr;
  const img   = category.imageUrl || `/categories/${category.slug}.jpg`;

  return (
    <Link
      href={href}
      className="group relative block w-full h-full overflow-hidden rounded-[var(--radius-lg)]"
    >
      {/* Gradient base (always visible) */}
      <div
        className="absolute inset-0"
        style={{ background: GRADIENTS[index % GRADIENTS.length] }}
      />

      {/* Category image -- WooCommerce or Gemini-generated fallback */}
      <Image
              unoptimized
        src={img}
        alt={name}
        fill
        sizes="(max-width: 640px) 100vw, 400px"
        quality={75}
        className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
      />

      {/* Scrim */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.55) 70%, rgba(0,0,0,0.80) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Content */}
      <div
        className={cn(
          'absolute inset-x-0 bottom-0 p-4 sm:p-5',
          isRTL && 'text-right',
        )}
      >
        <span
          className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-black text-white mb-2"
          style={{ background: promo.color }}
        >
          {label}
        </span>

        <h3
          className={cn(
            'text-white font-black leading-tight tracking-tight',
            size === 'large' ? 'text-[length:var(--text-section-lg)]' : 'text-[15px] sm:text-[length:var(--text-section-md)]',
          )}
        >
          {name}
        </h3>

        <span
          className={cn(
            'inline-flex items-center gap-1 mt-1.5',
            'text-[10.5px] font-semibold uppercase tracking-[0.08em] text-white/70',
            'opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0',
            'transition-all duration-300',
            isRTL && 'flex-row-reverse',
          )}
          aria-hidden="true"
        >
          {isRTL ? 'تسوق الآن' : 'Decouvrir'}
          <ArrowRight size={9} strokeWidth={2.5} className={cn(isRTL && 'rotate-180')} />
        </span>
      </div>
    </Link>
  );
}

export default function PromoBanners({ categories, locale, className }: PromoBannersProps) {
  const isRTL = locale === 'ar';
  const cats  = categories.slice(0, 4);
  if (cats.length < 2) return null;

  const titleFr = 'Nos offres du moment';
  const titleAr = 'عروض اللحظة';

  return (
    <SectionShell
      tier="base"
      bg="white"
      dir={isRTL ? 'rtl' : 'ltr'}
      label={isRTL ? titleAr : titleFr}
      className={className}
    >
      <div>
        {/* Header */}
        <div
          className={cn(
            'flex items-center justify-between mb-5',
            isRTL && 'flex-row-reverse',
          )}
        >
          <h2 className="text-[length:var(--text-section-sm)] sm:text-[length:var(--text-section-lg)] font-black tracking-[-0.02em] text-[var(--color-text-primary)]">
            {isRTL ? titleAr : titleFr}
          </h2>
          <Link
            href={`/${locale}/offres`}
            className={cn(
              'inline-flex items-center gap-1.5 shrink-0',
              'text-[11px] font-semibold uppercase tracking-[0.07em]',
              'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]',
              'transition-colors duration-200',
              isRTL && 'flex-row-reverse',
            )}
          >
            {isRTL ? 'عرض الكل' : 'Voir tout'}
            <ArrowRight size={11} strokeWidth={2.5} className={cn(isRTL && 'rotate-180')} />
          </Link>
        </div>

        {/* Grid */}
        {cats.length >= 4 ? (
          <div
            className="grid gap-3 sm:gap-4"
            style={{
              gridTemplateColumns: '1fr 0.7fr 1fr',
              gridTemplateRows: '1fr 1fr',
              height: 'clamp(280px, 40vw, 480px)',
            }}
          >
            <div style={{ gridRow: '1 / span 2' }}>
              <BannerCard category={cats[0]} index={0} locale={locale} isRTL={isRTL} size="large" />
            </div>
            <div>
              <BannerCard category={cats[1]} index={1} locale={locale} isRTL={isRTL} size="small" />
            </div>
            <div style={{ gridRow: '1 / span 2' }}>
              <BannerCard category={cats[3]} index={3} locale={locale} isRTL={isRTL} size="large" />
            </div>
            <div>
              <BannerCard category={cats[2]} index={2} locale={locale} isRTL={isRTL} size="small" />
            </div>
          </div>
        ) : (
          <div
            className="grid grid-cols-2 gap-3 sm:gap-4"
            style={{ height: 'clamp(200px, 30vw, 320px)' }}
          >
            {cats.map((cat, i) => (
              <BannerCard key={cat.id} category={cat} index={i} locale={locale} isRTL={isRTL} size="large" />
            ))}
          </div>
        )}
      </div>
    </SectionShell>
  );
}
