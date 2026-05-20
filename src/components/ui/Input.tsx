'use client';

import { forwardRef, InputHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  startIcon?: ReactNode;
  suffix?: ReactNode;
  fullWidth?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    { label, error, hint, startIcon, suffix, fullWidth = true, className, id, ...props },
    ref
  ) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className={cn('flex flex-col gap-1', fullWidth && 'w-full')}>
        {label && (
          <label
            htmlFor={inputId}
            className="text-body-sm font-medium text-[var(--color-text-secondary)]"
          >
            {label}
          </label>
        )}
        <div
          className={cn(
            'relative flex items-center',
            'h-11 rounded-[var(--radius-md)]',
            'border border-[var(--color-surface-border)]',
            'bg-white',
            'transition-colors duration-150',
            'focus-within:border-[var(--color-primary)] focus-within:ring-2 focus-within:ring-[var(--color-primary)]/15',
            error && 'border-[var(--color-error)] focus-within:border-[var(--color-error)] focus-within:ring-[var(--color-error)]/15',
            props.disabled && 'bg-[var(--color-surface-muted)] opacity-60 cursor-not-allowed'
          )}
        >
          {startIcon && (
            <span className="flex items-center pl-3 text-[var(--color-text-muted)]">
              {startIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'flex-1 h-full px-3 py-2 bg-transparent',
              'text-body text-[var(--color-text-primary)]',
              'placeholder:text-[var(--color-text-muted)]',
              'outline-none border-none',
              'disabled:cursor-not-allowed',
              startIcon && 'pl-1.5',
              suffix && 'pr-1.5',
              className
            )}
            {...props}
          />
          {suffix && (
            <span className="flex items-center pr-3 text-[var(--color-text-muted)]">
              {suffix}
            </span>
          )}
        </div>
        {error && (
          <p className="text-tiny text-[var(--color-error)] mt-0.5">{error}</p>
        )}
        {hint && !error && (
          <p className="text-tiny text-[var(--color-text-muted)] mt-0.5">{hint}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
