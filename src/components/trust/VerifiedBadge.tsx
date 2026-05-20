/**
 * VerifiedBadge — "Achat vérifié" inline trust signal for product reviews.
 *
 * Shown next to reviewer names to distinguish genuine buyers from
 * anonymous commenters. Small, unobtrusive, but adds meaningful credibility.
 */
import { BadgeCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VerifiedBadgeProps {
  isRTL?:     boolean;
  /** 'badge' = pill, 'inline' = just icon + text */
  variant?:   'badge' | 'inline';
  className?: string;
}

export default function VerifiedBadge({
  isRTL   = false,
  variant = 'badge',
  className,
}: VerifiedBadgeProps) {
  const label = isRTL ? 'شراء موثق' : 'Achat vérifié';

  if (variant === 'inline') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1 text-[10.5px] text-emerald-700',
          isRTL && 'flex-row-reverse',
          className,
        )}
      >
        <BadgeCheck size={11} strokeWidth={2.5} aria-hidden="true" />
        {label}
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1',
        'px-2 py-[3px] rounded-full',
        'bg-emerald-50 border border-emerald-200',
        'text-[10px] font-semibold text-emerald-700',
        'leading-none',
        isRTL && 'flex-row-reverse',
        className,
      )}
    >
      <BadgeCheck size={10} strokeWidth={2.5} aria-hidden="true" />
      {label}
    </span>
  );
}
