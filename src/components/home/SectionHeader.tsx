import Link from '@/components/ui/ShopLink';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * SectionHeader — Remo.ma unified section heading component.
 *
 * Variants:
 *  'light'     — white background (default)
 *  'dark'      — dark/ink background (BrandStatement, SocialProof)
 *  'editorial' — large cinematic heading (EditorialBreak, EcosystemBanner)
 *  'compact'   — smaller heading for dense sections
 *
 * All text sizes pull from the --text-section-* CSS var scale.
 */

interface SectionHeaderProps {
  title:      string;
  subtitle?:  string;
  tag?:       string;          // small chip above title (e.g. "Selection du jour")
  href?:      string;
  linkLabel?: string;
  isRTL?:     boolean;
  className?: string;
  aside?:     React.ReactNode;
  variant?:   'light' | 'dark' | 'editorial' | 'compact';
  align?:     'left' | 'center';
}

export default function SectionHeader({
  title,
  subtitle,
  tag,
  href,
  linkLabel,
  isRTL      = false,
  className,
  aside,
  variant    = 'light',
  align      = 'left',
}: SectionHeaderProps) {
  const isDark      = variant === 'dark';
  const isEditorial = variant === 'editorial';
  const isCompact   = variant === 'compact';
  const isCentered  = align === 'center';

  const defaultLabel = isRTL ? 'عرض الكل' : 'Voir tout';

  return (
    <div
      className={cn(
        'flex gap-4 mb-6 sm:mb-8',
        isCentered ? 'flex-col items-center text-center' : 'items-start justify-between',
        className,
      )}
    >
      {/* Left / Center — tag + title + subtitle */}
      <div className={cn('min-w-0', isCentered && 'flex flex-col items-center')}>

        {/* Tag chip */}
        {tag && (
          <span
            className={cn(
              'inline-flex items-center mb-2.5',
              'text-[length:var(--text-label,0.6875rem)] font-black uppercase tracking-[0.12em]',
              isDark
                ? 'text-white/50'
                : 'text-[var(--color-text-muted)]',
            )}
          >
            {tag}
          </span>
        )}

        {/* Title */}
        <div
          className={cn(
            'flex items-baseline gap-3 flex-wrap',
            isRTL && 'flex-row-reverse',
            isCentered && 'justify-center',
          )}
        >
          <h2
            className={cn(
              'font-black tracking-tight leading-[1.1]',
              isEditorial
                ? 'text-[length:var(--text-section-xl)] tracking-[-0.04em]'
                : isCompact
                  ? 'text-[length:var(--text-section-sm)] tracking-[-0.01em]'
                  : 'text-[length:var(--text-section-lg)] tracking-[-0.03em]',
              isDark
                ? 'text-white'
                : 'text-[var(--color-text-heading)]',
            )}
          >
            {title}
          </h2>

          {aside && (
            <span
              className={cn(
                'text-[12.5px] font-normal tabular-nums',
                isDark ? 'text-white/50' : 'text-[var(--color-text-muted)]',
              )}
            >
              {aside}
            </span>
          )}
        </div>

        {/* Subtitle */}
        {subtitle && (
          <p
            className={cn(
              'mt-1.5 leading-snug',
              isEditorial ? 'text-[15px]' : 'text-[13px]',
              isDark
                ? 'text-white/60'
                : 'text-[var(--color-text-muted)]',
            )}
          >
            {subtitle}
          </p>
        )}
      </div>

      {/* Right — "Voir tout" link (hidden in centered/editorial mode) */}
      {href && !isCentered && (
        <Link
          href={href}
          className={cn(
            'flex-shrink-0 inline-flex items-center gap-[5px]',
            'text-[10.5px] font-semibold tracking-[0.06em] uppercase mt-[4px]',
            isDark
              ? 'text-white/45 hover:text-white/90'
              : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]',
            'transition-colors duration-[var(--duration-hover)]',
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
