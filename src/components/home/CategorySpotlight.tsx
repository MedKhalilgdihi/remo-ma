'use client';

/**
 * CategorySpotlight — Remo.ma cinematic category discovery.
 *
 * This is NOT a horizontal scroll. It is an intentional editorial grid —
 * a deliberate, full-viewport centerpiece that anchors the browsing experience.
 *
 * Layout — asymmetric grid (works at all viewports):
 *   [ Featured category — tall, dominant ]  [ Cat 2 — top half   ]
 *   [         (left, ~58% width)         ]  [ Cat 3 — bottom half ]
 *
 * Each card is a full-bleed lifestyle image with a dark scrim and
 * a single large white category name. Nothing else.
 *
 * Design references: COS shop, Aesop, Apple Store editorial moments.
 */

import Image from 'next/image';
import Link from '@/components/ui/ShopLink';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Category } from '@/types';

interface CategorySpotlightProps {
  categories: Category[];
  className?: string;
  locale: string;
}

// Fallback gradient palette — warm, editorial, not garish
const GRADIENTS = [
  'linear-gradient(155deg, hsl(220 28% 52%) 0%, hsl(240 38% 30%) 100%)',
  'linear-gradient(155deg, hsl(168 24% 48%) 0%, hsl(190 36% 28%) 100%)',
  'linear-gradient(155deg, hsl(35 36% 54%) 0%, hsl(20 40% 34%) 100%)',
  'linear-gradient(155deg, hsl(270 22% 50%) 0%, hsl(290 34% 30%) 100%)',
  'linear-gradient(155deg, hsl(330 28% 52%) 0%, hsl(350 38% 30%) 100%)',
];

interface SpotlightCardProps {
  category: Category;
  index: number;
  locale: string;
  isRTL: boolean;
  size: 'featured' | 'secondary';
}

function SpotlightCard({ category, index, locale, isRTL, size }: SpotlightCardProps) {
  const name = isRTL ? category.name.ar : category.name.fr;
  const href = `/${locale}/category/${category.slug}`;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.65, delay: index * 0.10, ease: [0.21, 0.47, 0.32, 0.98] }}
      className="relative h-full"
    >
      <Link
        href={href}
        className={cn(
          'group block relative w-full h-full overflow-hidden',
          size === 'featured' ? 'rounded-[var(--radius-xl)]' : 'rounded-[var(--radius-lg)]',
        )}
      >
        {/* Image or gradient */}
        {category.imageUrl ? (
          <Image
              unoptimized
            src={category.imageUrl}
            alt={name}
            fill
            sizes="(max-width: 639px) 60vw, (max-width: 1023px) 55vw, 700px"
            quality={75}
            className={cn(
              'object-cover',
              'transition-transform duration-[1100ms] ease-out will-change-transform',
              'group-hover:scale-[1.04]',
            )}
            priority={index === 0}
          />
        ) : (
          <div
            className="absolute inset-0"
            style={{ background: GRADIENTS[index % GRADIENTS.length] }}
          />
        )}

        {/* Scrim — cinematic gradient, heavier at bottom */}
        <div
          className="absolute inset-0"
          style={{
            background: size === 'featured'
              ? `linear-gradient(
                  to bottom,
                  rgba(0,0,0,0)     0%,
                  rgba(0,0,0,0.03) 38%,
                  rgba(0,0,0,0.55) 70%,
                  rgba(0,0,0,0.85) 100%
                )`
              : `linear-gradient(
                  to bottom,
                  rgba(0,0,0,0)     0%,
                  rgba(0,0,0,0.05) 40%,
                  rgba(0,0,0,0.62) 72%,
                  rgba(0,0,0,0.88) 100%
                )`,
          }}
          aria-hidden="true"
        />

        {/* Content */}
        <div
          className={cn(
            'absolute inset-x-0 bottom-0',
            size === 'featured' ? 'p-5 sm:p-7' : 'p-4 sm:p-5',
            isRTL && 'text-right',
          )}
        >
          {/* Category name */}
          <span
            className={cn(
              'block text-white leading-tight font-bold tracking-[-0.01em]',
              size === 'featured'
                ? 'text-[length:var(--text-section-lg)] sm:text-[length:var(--text-section-xl)] lg:text-[clamp(1.75rem,2.5vw,2rem)]'
                : 'text-[15px] sm:text-[length:var(--text-section-md)]',
            )}
          >
            {name}
          </span>

          {/* "Découvrir" link — whisper-level, only on hover */}
          <span
            className={cn(
              'inline-flex items-center gap-1.5 mt-2',
              'text-[11px] font-semibold uppercase tracking-[0.08em] text-white/65',
              'opacity-0 group-hover:opacity-100',
              'translate-y-1 group-hover:translate-y-0',
              'transition-all duration-300 ease-out',
              isRTL && 'flex-row-reverse',
            )}
            aria-hidden="true"
          >
            {isRTL ? 'اكتشف' : 'Découvrir'}
            <ArrowRight size={10} strokeWidth={2.5} className={cn(isRTL && 'rotate-180')} />
          </span>
        </div>
      </Link>
    </motion.div>
  );
}

export default function CategorySpotlight({ categories, className, locale }: CategorySpotlightProps) {
  const isRTL = locale === 'ar';
  const loading = !categories || categories.length === 0;

  // Show at most 5 categories — featured (0) + up to 4 secondary
  const visible = categories.slice(0, 5);

  if (loading) {
    return (
      <section className={cn('container-remo', className)}>
        <div className="grid grid-cols-[58fr_42fr] gap-2 sm:gap-3" style={{ height: 'clamp(320px, 56vw, 560px)' }}>
          <div className="skeleton rounded-[var(--radius-xl)] h-full" />
          <div className="flex flex-col gap-2 sm:gap-3">
            <div className="skeleton rounded-[var(--radius-lg)] flex-1" />
            <div className="skeleton rounded-[var(--radius-lg)] flex-1" />
          </div>
        </div>
      </section>
    );
  }

  const [featured, ...secondary] = visible;
  const pair = secondary.slice(0, 2);
  const extras = secondary.slice(2); // up to 2 more shown as a bottom row

  return (
    <section
      className={cn('container-remo', className)}
      aria-label={isRTL ? 'اكتشف أقسامنا' : 'Découvrir nos univers'}
    >
      {/* Section label */}
      <div className={cn('flex items-center justify-between mb-4 sm:mb-5', isRTL && 'flex-row-reverse')}>
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[var(--color-text-subtle)]">
          {isRTL ? 'أقسامنا' : 'Nos univers'}
        </p>
        <Link
          href={`/${locale}`}
          className={cn(
            'inline-flex items-center gap-[5px]',
            'text-[10.5px] font-semibold tracking-[0.06em] uppercase',
            'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]',
            'transition-colors duration-200',
            isRTL && 'flex-row-reverse',
          )}
        >
          {isRTL ? 'عرض الكل' : 'Voir tout'}
          <ArrowRight size={10} strokeWidth={2.5} className={cn(isRTL && 'rotate-180')} />
        </Link>
      </div>

      {/* Main grid — asymmetric */}
      <div
        className={cn('grid gap-2 sm:gap-3', isRTL && '[direction:rtl]')}
        style={{
          gridTemplateColumns: '58fr 42fr',
          height: 'clamp(300px, 52vw, 540px)',
        }}
      >
        {/* Featured — tall left card */}
        {featured && (
          <SpotlightCard
            category={featured}
            index={0}
            locale={locale}
            isRTL={isRTL}
            size="featured"
          />
        )}

        {/* Two secondary cards stacked right */}
        <div className="flex flex-col gap-2 sm:gap-3">
          {pair.map((cat, i) => (
            <SpotlightCard
              key={cat.id}
              category={cat}
              index={i + 1}
              locale={locale}
              isRTL={isRTL}
              size="secondary"
            />
          ))}
          {/* Placeholder if fewer than 2 secondary */}
          {pair.length < 2 && (
            <div className="flex-1 rounded-[var(--radius-lg)] bg-[var(--color-surface-muted)]" aria-hidden="true" />
          )}
        </div>
      </div>

      {/* Optional bottom row for extra categories */}
      {extras.length > 0 && (
        <div
          className={cn('grid gap-2 sm:gap-3 mt-2 sm:mt-3')}
          style={{
            gridTemplateColumns: `repeat(${extras.length}, 1fr)`,
            height: 'clamp(120px, 20vw, 200px)',
          }}
        >
          {extras.map((cat, i) => (
            <SpotlightCard
              key={cat.id}
              category={cat}
              index={i + 3}
              locale={locale}
              isRTL={isRTL}
              size="secondary"
            />
          ))}
        </div>
      )}
    </section>
  );
}
