/**
 * CategoryIconsRail — marjanemall-style horizontal category discovery.
 *
 * Circular category icons with name below.
 * Horizontally scrollable, touch-friendly, clean white bg.
 * Like marjanemall.ma's category row — functional, no clutter.
 */

import Image from 'next/image';
import Link from '@/components/ui/ShopLink';
import { cn } from '@/lib/utils';
import type { Category } from '@/types';

interface CategoryIconsRailProps {
  locale:     string;
  categories: Category[];
  className?: string;
}

// Fallback gradient for categories without images
const GRADIENTS = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
  'linear-gradient(135deg, #fccb90 0%, #d57eeb 100%)',
  'linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)',
];

export default function CategoryIconsRail({ locale, categories, className }: CategoryIconsRailProps) {
  const isRTL  = locale === 'ar';

  if (!categories || categories.length === 0) {
    // Skeleton
    return (
      <section className={cn('section-pad py-6 sm:py-[var(--section-py-md)] bg-white', className)}>
        <div
          className="flex gap-5 sm:gap-7 overflow-x-auto scroll-hide px-[var(--container-pad,1.25rem)]"
          style={{ scrollbarWidth: 'none' }}
        >
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="flex-none flex flex-col items-center gap-2">
              <div className="w-[72px] h-[72px] sm:w-[88px] sm:h-[88px] rounded-full skeleton" />
              <div className="h-2.5 w-14 rounded-full skeleton" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      className={cn('py-6 sm:py-[var(--section-py-md)] bg-white border-b border-[var(--color-surface-border)]', className)}
      aria-label={isRTL ? 'تصفح الأقسام' : 'Explorer les catégories'}
    >
      {/* Outer: centers items when they fit, scrolls when they overflow */}
      <div
        className="overflow-x-auto scroll-hide"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none', maxWidth: '1376px', marginLeft: 'auto', marginRight: 'auto' }}
      >
      <div
        className={cn(
          'flex gap-5 sm:gap-8 justify-center',
          'px-[var(--container-pad,1.25rem)]',
          isRTL && 'flex-row-reverse',
        )}
        style={{ minWidth: 'max-content' }}
      >
        {categories.map((category, i) => {
          const name = isRTL ? category.name.ar : category.name.fr;
          const href = `/${locale}/category/${category.slug}`;

          return (
            <Link
              key={category.id}
              href={href}
              className={cn(
                'flex-none flex flex-col items-center gap-2',
                'group cursor-pointer',
              )}
            >
              {/* Circle — outer: ring on hover / inner: overflow-hidden for scale */}
              <div
                className="rounded-full flex-none transition-all duration-300 group-hover:bg-[var(--color-accent)]"
                style={{
                  width: 'clamp(72px, 9vw, 88px)',
                  height: 'clamp(72px, 9vw, 88px)',
                  padding: '2.5px',
                  background: 'rgba(0,0,0,0.07)',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
                }}
              >
                <div className="relative w-full h-full rounded-full overflow-hidden">
                  {category.imageUrl ? (
                    <Image
              unoptimized
                      src={category.imageUrl}
                      alt={name}
                      fill
                      sizes="88px"
                      quality={65}
                      className="object-cover group-hover:scale-110 transition-transform duration-[var(--duration-panel)]"
                    />
                  ) : (
                    <div
                      className="w-full h-full"
                      style={{ background: GRADIENTS[i % GRADIENTS.length] }}
                    />
                  )}
                </div>
              </div>

              {/* Name */}
              <span
                className={cn(
                  'text-center text-[11px] sm:text-[12px] font-semibold leading-tight',
                  'text-[var(--color-text-secondary)] group-hover:text-[var(--color-text-primary)]',
                  'transition-colors duration-200',
                  'max-w-[80px] line-clamp-2',
                )}
              >
                {name}
              </span>
            </Link>
          );
        })}

      </div>
      </div>
    </section>
  );
}
