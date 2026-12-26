'use client'; // no hooks: the page then carries the props only, not the markup twice

/**
 * HomeSectionHeading — one heading style for every homepage section.
 * Direction comes from the parent `dir` attribute (no row-reverse hacks).
 */

import Link from '@/components/ui/ShopLink';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HomeSectionHeadingProps {
  title:      string;
  sub?:       string;
  href?:      string;
  linkLabel?: string;
  isRTL:      boolean;
  className?: string;
}

export default function HomeSectionHeading({
  title,
  sub,
  href,
  linkLabel,
  isRTL,
  className,
}: HomeSectionHeadingProps) {
  return (
    <div className={cn('mb-6 flex items-end justify-between gap-4 sm:mb-8', className)}>
      <div className="min-w-0">
        <h2 className="text-[22px] font-bold leading-tight tracking-[-0.02em] text-[var(--color-text-primary)] sm:text-[26px]">
          {title}
        </h2>
        {sub && (
          <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--color-text-secondary)] sm:text-[15px]">
            {sub}
          </p>
        )}
      </div>

      {href && (
        <Link
          href={href}
          className="inline-flex flex-none items-center gap-1 whitespace-nowrap text-[13.5px] font-semibold text-[var(--color-primary)] underline-offset-4 hover:underline"
        >
          {linkLabel ?? (isRTL ? 'عرض الكل' : 'Voir tout')}
          <ArrowRight size={15} strokeWidth={2} className={cn(isRTL && 'rotate-180')} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
