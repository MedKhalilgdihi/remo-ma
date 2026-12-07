/**
 * CODReassurance — Cash-on-Delivery psychology block.
 *
 * Morocco context: ~70% of e-commerce orders use COD.
 * This block is the #1 conversion lever for first-time Moroccan buyers.
 *
 * Design: green-themed, warm, reassuring — not alarming.
 * Three micro-guarantees below the headline eliminate the
 * "I pay but never receive" fear that dominates Moroccan buyer psychology.
 */
import { Banknote, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { COD_GUARANTEES } from '@/lib/trust/config';
import { TRUST }           from '@/lib/brand/voice';

interface CODReassuranceProps {
  isRTL?:     boolean;
  className?: string;
  /** 'card' = standalone block, 'inline' = flush with parent */
  variant?:   'card' | 'inline';
}

export default function CODReassurance({
  isRTL   = false,
  className,
  variant = 'card',
}: CODReassuranceProps) {
  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className={cn(
        variant === 'card' && [
          'rounded-[var(--radius-lg)]',
          'border border-[var(--color-surface-border)]',
          'bg-gradient-to-br from-[var(--color-brand-soft)] to-[var(--color-bg)]',
          'p-4',
        ],
        className,
      )}
    >
      {/* Headline */}
      <div className={cn('flex items-start gap-3', isRTL && 'flex-row-reverse')}>
        <div className="flex-none w-9 h-9 rounded-[var(--radius-md)] bg-emerald-100 flex items-center justify-center">
          <Banknote size={18} strokeWidth={1.8} className="text-emerald-700" aria-hidden="true" />
        </div>
        <div>
          <p className="text-[13.5px] font-bold text-emerald-800 leading-snug">
            {isRTL ? TRUST.cod.long.ar : TRUST.cod.long.fr}
          </p>
          <p className="text-[11.5px] text-emerald-700/80 mt-0.5 leading-snug">
            {isRTL ? TRUST.cod.tag.ar : TRUST.cod.tag.fr}
          </p>
        </div>
      </div>

      {/* Three micro-guarantees */}
      <ul className="mt-3.5 flex flex-col gap-2">
        {COD_GUARANTEES.map((g, i) => (
          <li
            key={i}
            className={cn(
              'flex items-start gap-2',
              isRTL && 'flex-row-reverse',
            )}
          >
            <Check
              size={13}
              strokeWidth={2.5}
              className="flex-none mt-[2px] text-emerald-600"
              aria-hidden="true"
            />
            <span className="text-[11.5px] text-emerald-800/75 leading-[1.5]">
              {isRTL ? g.ar : g.fr}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
