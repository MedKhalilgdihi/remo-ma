import { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export type BadgeVariant = 'new' | 'sale' | 'hot' | 'bestseller' | 'soldout' | 'info' | 'success';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  label: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  new:        'bg-[var(--color-secondary)] text-white',
  sale:       'bg-[var(--color-primary)] text-white',
  hot:        'bg-orange-500 text-white',
  bestseller: 'bg-amber-500 text-white',
  soldout:    'bg-[var(--color-text-muted)] text-white',
  info:       'bg-[var(--color-secondary-light)] text-white',
  success:    'bg-[var(--color-success)] text-white',
};

export default function Badge({ variant = 'info', label, className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5',
        'text-[11px] font-bold uppercase tracking-wide',
        'rounded-[var(--radius-sm)]',
        'leading-none whitespace-nowrap',
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {label}
    </span>
  );
}
