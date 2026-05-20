import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  href?: string;              // "Voir tout" link target
  linkLabel?: string;         // defaults to "Voir tout" / "عرض الكل"
  isRTL?: boolean;
  className?: string;
  /** Attach a small label beside the title (e.g. countdown timer) */
  aside?: React.ReactNode;
}

export default function SectionHeader({
  title,
  subtitle,
  href,
  linkLabel,
  isRTL = false,
  className,
  aside,
}: SectionHeaderProps) {
  const defaultLabel = isRTL ? 'عرض الكل' : 'Voir tout';

  return (
    <div
      className={cn(
        'flex items-start justify-between gap-4 mb-6 sm:mb-8',
        className,
      )}
    >
      {/* Left — title + optional subtitle */}
      <div className="min-w-0">
        <div className={cn('flex items-baseline gap-3 flex-wrap', isRTL && 'flex-row-reverse')}>
          <h2
            className={cn(
              'text-[19px] sm:text-[21px] font-extrabold tracking-[-0.03em]',
              'text-[var(--color-text-primary)] leading-tight',
            )}
          >
            {title}
          </h2>

          {aside && (
            <span className="text-[12.5px] text-[var(--color-text-muted)] font-normal tabular-nums">
              {aside}
            </span>
          )}
        </div>

        {subtitle && (
          <p className="text-[13px] text-[var(--color-text-muted)] mt-1 leading-snug">
            {subtitle}
          </p>
        )}
      </div>

      {/* Right — "Voir tout" */}
      {href && (
        <Link
          href={href}
          className={cn(
            'flex-shrink-0 inline-flex items-center gap-[5px]',
            'text-[10.5px] font-semibold tracking-[0.06em] uppercase',
            'text-[var(--color-text-muted)]',
            'hover:text-[var(--color-text-primary)] transition-colors duration-200',
            'mt-[4px]',
          )}
        >
          {linkLabel ?? defaultLabel}
          <ArrowRight
            size={11}
            strokeWidth={2.5}
            className={cn('flex-none', isRTL && 'rotate-180')}
            aria-hidden="true"
          />
        </Link>
      )}
    </div>
  );
}
