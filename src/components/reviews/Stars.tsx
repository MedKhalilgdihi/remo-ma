/**
 * Read-only star row, shared by every place that shows a verified rating.
 * Partial fill: 3.5 shows three and a half stars, never four.
 */

import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

const FIVE = [1, 2, 3, 4, 5];

export default function Stars({
  rating,
  size = 14,
  label,
  className,
}: {
  rating:     number;
  size?:      number;
  /** Text for screen readers; leave out when the figure is written next to it */
  label?:     string;
  className?: string;
}) {
  const percent = Math.max(0, Math.min(100, (rating / 5) * 100));
  return (
    <span
      className={cn('relative inline-block flex-none align-middle', className)}
      style={{ width: size * 5, height: size }}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      <span className="absolute inset-0 flex">
        {FIVE.map(s => <Star key={s} size={size} strokeWidth={0} className="flex-none fill-[var(--color-surface-border)]" />)}
      </span>
      {/* start-0: fills from the right in Arabic */}
      <span className="absolute inset-y-0 start-0 flex overflow-hidden" style={{ width: `${percent}%` }}>
        {FIVE.map(s => <Star key={s} size={size} strokeWidth={0} className="flex-none fill-[var(--color-gold)]" />)}
      </span>
    </span>
  );
}
