/**
 * CategoryRail — Remo.ma cinematic category explorer.
 * RSC — no 'use client', no Framer Motion. CSS fade-in stagger.
 *
 * Design philosophy:
 *  • Tall portrait cards (2:3) — more image, less chrome.
 *  • Wide cards fill the viewport and bleed invitingly off-screen.
 *  • Deep gradient scrim — category name always readable.
 *  • Hover: slow 1.05 image scale — feels alive, not frantic.
 *  • No arrows, no dots — swipe is the only gesture on mobile.
 */

import Image from 'next/image';
import Link from '@/components/ui/ShopLink';
import { cn } from '@/lib/utils';
import type { Category } from '@/types';

interface CategoryRailProps {
  locale:     string;
  categories: Category[];
  className?: string;
}

function CategoryCardSkeleton({ wide = false }: { wide?: boolean }) {
  return (
    <div
      className={cn(
        'flex-none rounded-[var(--radius-lg)] overflow-hidden skeleton',
        wide ? 'w-[172px] sm:w-[208px]' : 'w-[140px] sm:w-[168px]',
        'aspect-[2/3]',
      )}
      aria-hidden="true"
    />
  );
}

interface CategoryCardProps {
  category: Category;
  index:    number;
  locale:   string;
  isRTL:    boolean;
}

function CategoryCard({ category, index, locale, isRTL }: CategoryCardProps) {
  const isFirst = index === 0;
  const name    = isRTL ? category.name.ar : category.name.fr;
  const href    = `/${locale}/category/${category.slug}`;
  const HUES    = [220, 168, 270, 35, 195, 330, 145, 55];
  const hue     = HUES[index % HUES.length];
  // CSS stagger: each card fades up with an incrementing delay
  const delay   = `${(index * 0.055).toFixed(3)}s`;

  return (
    <div
      className="flex-none snap-start animate-fade-up"
      style={{ animationDelay: delay, animationFillMode: 'both' }}
    >
      {/* FIX: aspect-ratio on div — <a> tags collapse on mobile Safari */}
      <div
        className={cn(
          'group relative overflow-hidden rounded-[var(--radius-lg)]',
          isFirst ? 'w-[172px] sm:w-[208px]' : 'w-[140px] sm:w-[168px]',
          'aspect-[2/3]',
          'select-none',
        )}
      >
        <Link
          href={href}
          className="absolute inset-0"
          aria-label={name}
        >
          {category.imageUrl ? (
            <Image
                unoptimized
              src={category.imageUrl}
              alt={name}
              fill
              sizes="(max-width: 639px) 45vw, 200px"
              quality={70}
              className={cn(
                'object-cover',
                'transition-transform duration-[900ms] ease-out will-change-transform',
                'group-hover:scale-[1.05]',
              )}
            />
          ) : (
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(160deg,
                  hsl(${hue} 28% 58%) 0%,
                  hsl(${hue + 30} 38% 34%) 100%
                )`,
              }}
            />
          )}
        </Link>

        {/* Scrim */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `linear-gradient(
              to bottom,
              rgba(0,0,0,0)     0%,
              rgba(0,0,0,0.02) 40%,
              rgba(0,0,0,0.48) 68%,
              rgba(0,0,0,0.80) 100%
            )`,
          }}
          aria-hidden="true"
        />

        {/* Category name */}
        <div className={cn('absolute bottom-0 inset-x-0 px-3.5 pb-4 pointer-events-none')}>
          <span
            className={cn(
              'block text-white leading-tight',
              isFirst
                ? 'text-[15px] sm:text-[16px] font-bold tracking-[-0.01em]'
                : 'text-[13px] sm:text-[14px] font-semibold tracking-[0]',
              isRTL && 'text-right',
            )}
          >
            {name}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function CategoryRail({ locale, categories, className }: CategoryRailProps) {
  const isRTL   = locale === 'ar';
  const loading = !categories || categories.length === 0;

  return (
    <section
      className={cn('w-full', className)}
      aria-label={isRTL ? 'تصفح الفئات' : 'Explorer les catégories'}
    >
      <div
        className={cn(
          'flex gap-2.5',
          'overflow-x-auto snap-x snap-mandatory',
          'px-[var(--container-pad,1.25rem)]',
          'scroll-hide',
        )}
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {loading
          ? Array.from({ length: 7 }).map((_, i) => (
              <CategoryCardSkeleton key={i} wide={i === 0} />
            ))
          : categories.map((cat, i) => (
              <CategoryCard
                key={cat.id}
                category={cat}
                index={i}
                locale={locale}
                isRTL={isRTL}
              />
            ))
        }
        <div className="flex-none w-[var(--container-pad,1.25rem)] pointer-events-none" aria-hidden="true" />
      </div>
    </section>
  );
}
