/**
 * PaymentReassurance — Payment block.
 *
 * Facts only: cash on delivery is the only payment method (owner, 2026-12-12;
 * card payment is not offered), the HTTPS connection, and the return window
 * from lib/geo/facts.ts. Older versions listed Visa / Mastercard / CMI,
 * Cash Plus, "3D Secure" and "SSL 256-bit", none of which the store offers.
 * Compact version for cart/checkout footer, full version for /a-propos.
 */

import { Lock, Banknote, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { RETURN_WINDOW_DAYS, daysFr, withinDaysAr } from '@/lib/geo/facts';

interface PaymentReassuranceProps {
  locale:     string;
  className?: string;
  compact?:   boolean;
}

const METHODS = [
  { id: 'cod', labelFr: 'Paiement à la livraison', labelAr: 'الدفع عند الاستلام', color: '#059669' },
];

const SECURITY_BADGES = [
  {
    icon:    Lock,
    color:   '#059669',
    titleFr: 'HTTPS',
    titleAr: 'HTTPS',
    descFr:  'Connexion chiffrée',
    descAr:  'اتصال مشفر',
  },
  {
    icon:    Banknote,
    color:   '#2563EB',
    titleFr: 'Paiement à la livraison',
    titleAr: 'الدفع عند الاستلام',
    descFr:  'Vous payez à la réception',
    descAr:  'تدفع عند استلام طلبك',
  },
  {
    icon:    RotateCcw,
    color:   '#7C3AED',
    titleFr: 'Retour gratuit',
    titleAr: 'إرجاع مجاني',
    descFr:  `Sous ${daysFr(RETURN_WINDOW_DAYS)}`,
    descAr:  withinDaysAr(RETURN_WINDOW_DAYS),
  },
];

export default function PaymentReassurance({
  locale, className, compact = false,
}: PaymentReassuranceProps) {
  const isAr = locale === 'ar';

  if (compact) {
    return (
      <div
        className={cn(
          'flex flex-wrap items-center gap-3 px-4 py-3',
          'bg-[var(--color-surface-card)] border border-[var(--color-surface-border)]',
          'rounded-[var(--radius-lg)]',
          className,
        )}
        dir={isAr ? 'rtl' : 'ltr'}
      >
        <div className="flex items-center gap-1 text-[10px] font-bold text-[#059669]">
          <Lock size={10} />
          {isAr ? 'الدفع' : 'Paiement'}
        </div>
        <div className="w-px h-3 bg-[var(--color-surface-border)]" />
        <div className="flex gap-2 flex-wrap">
          {METHODS.map(m => (
            <span
              key={m.id}
              className="text-[10px] font-bold px-2 py-0.5 rounded-full border"
              style={{ color: m.color, borderColor: m.color + '40', background: m.color + '10' }}
            >
              {isAr ? m.labelAr : m.labelFr}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('w-full', className)} dir={isAr ? 'rtl' : 'ltr'}>
      <h3 className="text-[15px] font-bold text-[var(--color-text-primary)] mb-4">
        {isAr ? 'الدفع' : 'Paiement'}
      </h3>

      {/* Security badges */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {SECURITY_BADGES.map(badge => {
          const Icon = badge.icon;
          return (
            <div
              key={badge.titleFr}
              className="flex flex-col items-center text-center gap-1.5 p-3 rounded-[var(--radius-lg)] bg-[var(--color-surface-card)] border border-[var(--color-surface-border)]"
            >
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center"
                style={{ background: badge.color + '15' }}
              >
                <Icon size={16} style={{ color: badge.color }} />
              </div>
              <p className="text-[11px] font-bold text-[var(--color-text-primary)]">
                {isAr ? badge.titleAr : badge.titleFr}
              </p>
              <p className="text-[10px] text-[var(--color-text-subtle)]">
                {isAr ? badge.descAr : badge.descFr}
              </p>
            </div>
          );
        })}
      </div>

      {/* Assurance text */}
      <p className="text-[11px] text-[var(--color-text-subtle)] leading-relaxed">
        {isAr
          ? 'الدفع يتم نقداً عند الاستلام فقط، ولا نطلب أي بيانات بنكية. والاتصال بالموقع مشفر (HTTPS).'
          : 'Le paiement se fait uniquement en espèces à la livraison : aucune donnée bancaire n\'est demandée. La connexion au site est chiffrée (HTTPS).'}
      </p>
    </div>
  );
}
