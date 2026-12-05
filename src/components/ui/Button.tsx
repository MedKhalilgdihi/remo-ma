'use client';

import { forwardRef, ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
}

const variantStyles: Record<ButtonVariant, string> = {
  // primary = dark charcoal — the site identity is NOT red
  primary:   'bg-[var(--color-cta)] text-white hover:bg-[var(--color-text-secondary)] active:scale-[0.98] shadow-[0_4px_16px_rgba(0,0,0,0.18)]',
  secondary: 'bg-[var(--color-secondary)] text-white hover:bg-[var(--color-secondary-dark)] active:scale-[0.98]',
  outline:   'border border-[var(--color-surface-border)] bg-white text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)]',
  ghost:     'bg-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)]',
  danger:    'bg-[var(--color-error)] text-white hover:opacity-90 active:scale-[0.98]',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm:   'h-8 px-3 text-sm rounded-[var(--radius-sm)] gap-1.5',
  md:   'h-11 px-5 text-sm rounded-[var(--radius-md)] gap-2',
  lg:   'h-[52px] px-7 text-base rounded-[var(--radius-card)] gap-2',
  icon: 'h-10 w-10 rounded-[var(--radius-md)] p-0',
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      fullWidth = false,
      disabled,
      className,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          'inline-flex items-center justify-center font-semibold',
          'transition-all duration-150 ease-out',
          'cursor-pointer select-none',
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
          'focus-visible:outline-2 focus-visible:outline-[var(--color-accent)] focus-visible:outline-offset-2',
          variantStyles[variant],
          sizeStyles[size],
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        {loading ? (
          <>
            <span className="animate-spin h-4 w-4 rounded-full border-2 border-current border-t-transparent" />
            <span>{children}</span>
          </>
        ) : (
          children
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
