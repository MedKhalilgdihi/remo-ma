/**
 * SecurePaymentBlock — Payment method reassurance.
 *
 * Cash on delivery is the only payment method (owner, 2026-12-12). Older
 * versions showed Visa, Mastercard and Cash Plus icons and "SSL 256-bit
 * payments", none of which the store offers.
 */
import { Lock } from 'lucide-react';
import { cn } from '@/lib/utils';

function CODBadge({ isRTL, className }: { isRTL: boolean; className?: string }) {
  return (
    <div className={cn(
      'inline-flex items-center gap-1 h-[22px] px-2 rounded-[4px]',
      'bg-emerald-600 text-white',
      'font-semibold text-[9.5px] leading-none',
      className,
    )}>
      {isRTL ? 'الدفع عند الاستلام' : 'Paiement à la livraison'}
    </div>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────

interface SecurePaymentBlockProps {
  isRTL?:     boolean;
  className?: string;
}

export default function SecurePaymentBlock({
  isRTL   = false,
  className,
}: SecurePaymentBlockProps) {
  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className={cn('space-y-3', className)}
    >
      <div className={cn('flex flex-wrap items-center gap-2', isRTL && 'flex-row-reverse')}>
        <CODBadge isRTL={isRTL} />
      </div>

      <div className={cn('flex items-center gap-1.5', isRTL && 'flex-row-reverse')}>
        <Lock size={11} strokeWidth={2} className="flex-none text-[var(--color-text-muted)]" aria-hidden="true" />
        <p className="text-[10.5px] text-[var(--color-text-muted)] leading-snug">
          {isRTL
            ? 'تدفع نقداً عند الاستلام، ولا نطلب أي بيانات بنكية.'
            : 'Vous payez en espèces à la livraison, aucune donnée bancaire n\'est demandée.'}
        </p>
      </div>
    </div>
  );
}
