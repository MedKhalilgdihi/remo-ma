/**
 * Breadcrumb — Remo.ma shared navigation trail.
 *
 * Replaces the duplicated inline breadcrumb in PDP and category pages.
 * Minimal, warm-grey, no visual weight — the product is what matters.
 */

import Link from '@/components/ui/ShopLink';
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
    // Order follows the page `dir` (row-reverse used to un-mirror Arabic)
    <nav
      aria-label={isRTL ? 'مسار التنقل' : "Fil d'Ariane"}
      className={cn(
        'flex items-center flex-wrap gap-x-1.5 gap-y-1',
        className,
      )}
    >
      {items.map((item, i) => (
        <span key={i} className="flex min-w-0 items-center gap-1.5">
          {i > 0 && (
            <span
              className="text-[12px] text-[var(--color-text-muted)] opacity-50 select-none"
              aria-hidden="true"
            >
              /
            </span>
          )}

          {item.href ? (
            <Link
              href={item.href}
              className={cn(
                'text-[12.5px] text-[var(--color-text-muted)]',
                'hover:text-[var(--color-text-primary)] transition-colors duration-150',
              )}
            >
              {item.label}
            </Link>
          ) : (
            <span
              className="text-[12.5px] font-medium text-[var(--color-text-primary)] line-clamp-1 max-w-[220px] sm:max-w-[460px]"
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
