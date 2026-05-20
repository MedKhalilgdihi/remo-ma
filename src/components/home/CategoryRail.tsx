'use client';

/**
 * CategoryRail — Remo.ma cinematic category explorer.
 *
 * Design philosophy:
 *  • Tall portrait cards (2:3) — more image, less chrome.
 *  • Wide cards fill the viewport and bleed invitingly off-screen.
 *  • Deep gradient scrim — category name always readable, always elegant.
 *  • Name: large, white, quiet confidence. No product counts.
 *  • Hover: slow 1.05 image scale — feels alive, not frantic.
 *  • No arrows, no dots — swipe is the only gesture on mobile.
 *  • Gap tighter than the product rail — feels more editorial, like a magazine spread.
 */

import Image from 'next/image';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { Category } from '@/types';

interface CategoryRailProps {
  categories: Category[];
  className?: string;
}

function CategoryCardSkeleton({ wide = false }: { wide?: boolean }) {
  return (
    <div
      className={cn(
        'flex-none rounded-[18px] overflow-hidden skeleton',
        wide ? 'w-[172px] sm:w-[208px]' : 'w-[140px] sm:w-[168px]',
        'aspect-[2/3]',
      )}
      aria-hidden="true"
    />
  );
}

interface CategoryCardProps {
  category: Category;
  index: number;
  locale: string;
  isRTL: boolean;
}

function CategoryCard({ category, index, locale, isRTL }: CategoryCardProps) {
  const isFirst = index === 0;
  const name    = isRTL ? category.name.ar : category.name.fr;
  const href    = `/${locale}/category/${category.slug}`;

  // Tasteful fallback hues — one per category slot
  const HUES = [220, 168, 270, 35, 195, 330, 145, 55];
  const hue  = HUES[index % HUES.length];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.5, delay: index * 0.055, ease: [0.21, 0.47, 0.32, 0.98] }}
      className="flex-none snap-start"
    >
      <Link
        href={href}
        className={cn(
          'group block relative overflow-hidden rounded-[18px]',
          isFirst ? 'w-[172px] sm:w-[208px]' : 'w-[140px] sm:w-[168px]',
          'aspect-[2/3]',
          'select-none',
        )}
      >
        {/* Image or gradient fallback */}
        {category.imageUrl ? (
          <Image
            src={category.imageUrl}
            alt={name}
            fill
            sizes="(max-width: 639px) 45vw, 200px"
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

        {/* Scrim — always-on, deep at bottom */}
        <div
          className="absolute inset-0"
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
        <div
          className={cn(
            'absolute bottom-0 inset-x-0',
            'px-3.5 pb-4',
          )}
        >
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
      </Link>
    </motion.div>
  );
}

export default function CategoryRail({ categories, className }: CategoryRailProps) {
  const locale  = useLocale();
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

        {/* Right spacer */}
        <div className="flex-none w-[var(--container-pad,1.25rem)] pointer-events-none" aria-hidden="true" />
      </div>
    </section>
  );
}
