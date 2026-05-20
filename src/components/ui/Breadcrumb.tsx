/**
 * Breadcrumb — Remo.ma shared navigation trail.
 *
 * Replaces the duplicated inline breadcrumb in PDP and category pages.
 * Minimal, warm-grey, no visual weight — the product is what matters.
 */

import Link from 'next/link';
import { cn } from '@/lib/utils';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  isRTL?: boolean;
  className?: string;
}

export default function Breadcrumb({ items, isRTL = false, className }: BreadcrumbProps) {
  return (
    <nav
      aria-label={isRTL ? 'مسار التنقل' : "Fil d'Ariane"}
      className={cn(
        'flex items-center flex-wrap gap-x-1.5 gap-y-1',
        isRTL && 'flex-row-reverse',
        className,
      )}
    >
      {items.map((item, i) => (
        <span
          key={i}
          className={cn('flex items-center gap-1.5', isRTL && 'flex-row-reverse')}
        >
          {i > 0 && (
            <span
              className={cn(
                'text-[11px] text-[var(--color-text-muted)] opacity-35 select-none',
                isRTL && 'rotate-180',
              )}
              aria-hidden="true"
            >
              /
            </span>
          )}

          {item.href ? (
            <Link
              href={item.href}
              className={cn(
                'text-[12px] text-[var(--color-text-muted)]',
                'hover:text-[var(--color-text-primary)] transition-colors duration-150',
              )}
            >
              {item.label}
            </Link>
          ) : (
            <span
              className="text-[12px] font-medium text-[var(--color-text-primary)] line-clamp-1 max-w-[200px]"
              aria-current="page"
            >
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}
