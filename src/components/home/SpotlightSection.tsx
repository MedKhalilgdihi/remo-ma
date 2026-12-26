/**
 * SpotlightSection — Hero + grid editorial layout for new arrivals.
 *
 * Desktop: 1 large featured product (left, ~58%) + 2×2 compact grid (right)
 * Mobile:  hero card full width → horizontal scroll row below
 *
 * Commerce psychology:
 * - One dominant product draws the eye (editorial authority)
 * - Grid of 4 provides discovery without scroll friction
 * - "Nouveau" timing label creates FOMO without urgency gimmicks
 * - Premium still: no countdown timers, no flashing — just clear hierarchy
 *
 * Layout rhythm role:
 * - Placed after SplitStoryModule (dark cinematic pause)
 * - Provides the GRID DENSITY moment that follows the "dark breath"
 * - White bg — clean palette reset after two dark sections
 */

import Link from '@/components/ui/ShopLink';
import Image from 'next/image';
import { ArrowRight, Sparkles } from 'lucide-react';
import { cn, formatPrice, getDiscountPercent } from '@/lib/utils';
import type { Product } from '@/types';
import { SectionShell } from '@/components/ui/commerce';

interface SpotlightSectionProps {
  locale:      string;
  titleFr:         string;
  titleAr:         string;
  products:        Product[];
  href:            string;
  accentColor?:    string;
  trendingIds?:    string[];
  viewerCountMap?: Record<string, number>;
  className?:      string;
}

export default function SpotlightSection({
  titleFr,
  titleAr,
  products,
  href,
  accentColor    = '#2D9A60',
  trendingIds    = [],
  locale,
  className,
}: SpotlightSectionProps) {
  const isRTL  = locale === 'ar';
  const title  = isRTL ? titleAr : titleFr;

  const items = products.filter((p) => !!p.images[0]?.url).slice(0, 5);
  if (items.length < 3) return null;

  const [hero, ...rest] = items;
  const gridItems = rest.slice(0, 4);

  return (
    <SectionShell
      tier="base"
      bg="white"
      dir={isRTL ? 'rtl' : 'ltr'}
      label={title}
      className={className}
    >
      {/* ── Header ─────────────────────────────────────────────────── */}
        <div
          className={cn(
            'flex items-end justify-between mb-6 sm:mb-8',
            isRTL && 'flex-row-reverse',
          )}
        >
          <div className={cn('flex items-center gap-3', isRTL && 'flex-row-reverse')}>
            <Sparkles size={14} style={{ color: accentColor }} />
            <div className={cn(isRTL && 'text-right')}>
              <p
                className="text-[9px] font-bold uppercase tracking-[0.14em] mb-0.5"
                style={{ color: accentColor }}
              >
                {isRTL ? 'وصل للتو' : 'Tout juste arrivé'}
              </p>
              <h2 className="text-[length:var(--text-section-lg)] font-black tracking-[-0.025em] text-[var(--color-text-primary)]">
                {title}
              </h2>
            </div>
          </div>

          <Link
            href={href}
            className={cn(
              'hidden sm:inline-flex items-center gap-1.5 shrink-0',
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

        {/* ── Layout: desktop split / mobile stacked ──────────────────── */}
        <div className={cn(
          'grid gap-3 sm:gap-4',
          'grid-cols-1 sm:grid-cols-[1.65fr_1fr]',
          isRTL && 'sm:grid-cols-[1fr_1.65fr]',
        )}>

          {/* ── Hero product (large) ─────────────────────────────────── */}
          <HeroCard
            product={hero}
            locale={locale}
            isRTL={isRTL}
            accentColor={accentColor}
            isTrending={trendingIds.includes(String(hero.id))}
          />

          {/* ── 2×2 grid ─────────────────────────────────────────────── */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {gridItems.map((p, i) => (
              <CompactCard
                key={p.id}
                product={p}
                locale={locale}
                isRTL={isRTL}
                accentColor={accentColor}
                badgeLabel={isRTL ? 'جديد' : 'Nouveau'}
                priority={i === 0}
              />
            ))}
          </div>
        </div>

      {/* ── Bottom CTA ──────────────────────────────────────────────── */}
      <div className="flex justify-center mt-8">
        <Link
          href={href}
          className={cn(
            'inline-flex items-center gap-2 px-7 py-2.5 rounded-full',
            'text-[12px] font-bold uppercase tracking-[0.08em]',
            'border-2 border-[var(--color-surface-border)] text-[var(--color-text-secondary)]',
            'hover:border-[var(--color-text-primary)] hover:text-[var(--color-text-primary)]',
            'transition-all duration-200',
            isRTL && 'flex-row-reverse',
          )}
        >
          {isRTL ? 'استكشف كل الجديد' : 'Explorer les nouveautés'}
          <ArrowRight size={13} strokeWidth={2.5} className={cn(isRTL && 'rotate-180')} />
        </Link>
      </div>
    </SectionShell>
  );
}

// ─── HeroCard (large) ─────────────────────────────────────────────────────────

function HeroCard({
  product,
  locale,
  isRTL,
  accentColor,
  isTrending,
}: {
  product:     Product;
  locale:      string;
  isRTL:       boolean;
  accentColor: string;
  isTrending?: boolean;
}) {
  const name     = isRTL ? product.name.ar : product.name.fr;
  const image    = product.images[0];
  const href     = `/${locale}/product/${product.slug}`;
  const isOnSale = !!product.originalPrice && product.originalPrice > product.price;
  const discount = isOnSale ? getDiscountPercent(product.originalPrice!, product.price) : 0;

  return (
    <Link
      href={href}
      className={cn(
        'group relative flex flex-col overflow-hidden',
        'rounded-[var(--radius-xl)] sm:rounded-[var(--radius-xl)]',
        'bg-[var(--color-surface-warm)]',
        'border border-[var(--color-surface-border)]',
        'transition-all duration-300',
        'hover:shadow-[0_12px_40px_rgba(0,0,0,0.10)] hover:border-transparent',
        'min-h-[340px] sm:min-h-[460px]',
      )}
    >
      {/* "Nouveau" pill */}
      <div className={cn('absolute top-4 z-10', isRTL ? 'right-4' : 'left-4')}>
        <span
          className="text-[10px] font-black text-white px-3 py-1.5 rounded-full shadow-sm"
          style={{ background: accentColor }}
        >
          {isRTL ? 'جديد' : 'Nouveau'}
        </span>
      </div>

      {/* Discount */}
      {isOnSale && discount >= 10 && (
        <div className={cn('absolute top-4 z-10', isRTL ? 'left-4' : 'right-4')}>
          <span className="text-[10px] font-black text-white bg-[var(--color-primary)] px-2.5 py-1.5 rounded-full shadow-sm">
            -{discount}%
          </span>
        </div>
      )}

      {/* Image — takes most of card height */}
      <div className="relative flex-1 overflow-hidden min-h-[220px] sm:min-h-[300px]">
        <Image
              unoptimized
          src={image.url}
          alt={image.alt || name}
          fill
          priority
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 55vw, 704px"
          quality={72}
          className="object-contain p-6 sm:p-10 transition-transform duration-700 group-hover:scale-[1.04]"
        />

        {/* Trending badge */}
        {isTrending && (
          <div className={cn('absolute bottom-4', isRTL ? 'right-4' : 'left-4')}>
            <div
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-full',
                isRTL && 'flex-row-reverse',
              )}
              style={{
                background: 'rgba(255,255,255,0.92)',
                border: `1px solid ${accentColor}30`,
                backdropFilter: 'blur(8px)',
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full animate-pulse"
                style={{ background: accentColor }}
              />
              <span
                className="text-[9px] font-bold uppercase tracking-[0.1em]"
                style={{ color: accentColor }}
              >
                {isRTL ? 'رائج الآن' : 'Tendance'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Info panel */}
      <div
        className={cn(
          'flex flex-col p-5 sm:p-6',
          'border-t border-[var(--color-surface-border)]',
          'bg-white',
          isRTL && 'items-end text-right',
        )}
      >
        {product.brand && (
          <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-subtle)] mb-1">
            {product.brand}
          </p>
        )}
        <h3 className="text-[15px] sm:text-[16px] font-bold text-[var(--color-text-primary)] leading-snug line-clamp-2 mb-3">
          {name}
        </h3>
        <div className={cn('flex items-center gap-3', isRTL && 'flex-row-reverse justify-end')}>
          <span className="text-[length:var(--text-section-md)] font-black text-[var(--color-text-primary)]">
            {formatPrice(product.price)}
          </span>
          {isOnSale && (
            <span className="text-[12px] text-[var(--color-text-muted)] line-through">
              {formatPrice(product.originalPrice!)}
            </span>
          )}
          <span
            className={cn(
              'text-[10px] font-bold uppercase tracking-[0.08em] px-2.5 py-1 rounded-full',
              isRTL ? 'mr-auto' : 'ml-auto',
            )}
            style={{
              color: accentColor,
              background: `${accentColor}12`,
              border: `1px solid ${accentColor}25`,
            }}
          >
            {isRTL ? 'اشترِ الآن' : 'Voir →'}
          </span>
        </div>
      </div>
    </Link>
  );
}

// ─── CompactCard (2×2 grid items) ─────────────────────────────────────────────

function CompactCard({
  product,
  locale,
  isRTL,
  accentColor,
  badgeLabel,
  priority,
}: {
  product:    Product;
  locale:     string;
  isRTL:      boolean;
  accentColor: string;
  badgeLabel: string;
  priority?:  boolean;
}) {
  const name     = isRTL ? product.name.ar : product.name.fr;
  const image    = product.images[0];
  const href     = `/${locale}/product/${product.slug}`;
  const isOnSale = !!product.originalPrice && product.originalPrice > product.price;
  const discount = isOnSale ? getDiscountPercent(product.originalPrice!, product.price) : 0;

  return (
    <Link
      href={href}
      className={cn(
        'group relative flex flex-col overflow-hidden',
        'rounded-[var(--radius-lg)] sm:rounded-[var(--radius-lg)]',
        'bg-[var(--color-surface-warm)]',
        'border border-[var(--color-surface-border)]',
        'transition-all duration-300',
        'hover:shadow-[0_6px_20px_rgba(0,0,0,0.09)] hover:border-transparent hover:-translate-y-0.5',
      )}
    >
      {/* Badge */}
      <div className={cn('absolute top-2 z-10', isRTL ? 'right-2' : 'left-2')}>
        <span
          className="text-[9px] font-black text-white px-2 py-1 rounded-full"
          style={{ background: accentColor }}
        >
          {badgeLabel}
        </span>
      </div>

      {/* Discount */}
      {isOnSale && discount >= 15 && (
        <div className={cn('absolute top-2 z-10', isRTL ? 'left-2' : 'right-2')}>
          <span className="text-[9px] font-black text-white bg-[var(--color-primary)] px-1.5 py-1 rounded-full">
            -{discount}%
          </span>
        </div>
      )}

      {/* Image */}
      <div
        className="relative w-full overflow-hidden bg-white rounded-t-[14px] sm:rounded-t-[16px]"
        style={{ aspectRatio: '1/1' }}
      >
        {image?.url ? (
          <Image
              unoptimized
            src={image.url}
            alt={image.alt || name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, 25vw"
            quality={70}
            className="object-contain p-3 sm:p-4 transition-transform duration-500 group-hover:scale-[1.05]"
          />
        ) : (
          <div className="absolute inset-0 bg-[var(--color-surface-alt)]" />
        )}
      </div>

      {/* Info */}
      <div className={cn('p-2.5 sm:p-3', isRTL && 'text-right')}>
        <h3 className="text-[11px] sm:text-[12px] font-semibold text-[var(--color-text-primary)] leading-snug line-clamp-2 mb-1.5">
          {name}
        </h3>
        <div className={cn('flex items-baseline gap-1.5', isRTL && 'flex-row-reverse')}>
          <span className="text-[13px] font-black text-[var(--color-text-primary)]">
            {formatPrice(product.price)}
          </span>
          {isOnSale && (
            <span className="text-[10px] text-[var(--color-text-muted)] line-through">
              {formatPrice(product.originalPrice!)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
