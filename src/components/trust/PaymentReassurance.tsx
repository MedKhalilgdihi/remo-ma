/**
 * PaymentReassurance — Payment security & methods block.
 *
 * Shows SSL security, accepted payment methods.
 * Compact version for cart/checkout footer, full version for /a-propos.
 */

import { Lock, Shield, CreditCard } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PaymentReassuranceProps {
  locale:     string;
  className?: string;
  compact?:   boolean;
}

const METHODS = [
  { id: 'cod',        labelFr: 'Paiement livraison', labelAr: 'دفع عند الاستلام', color: '#059669', icon: '💵' },
  { id: 'visa',       labelFr: 'Visa',               labelAr: 'فيزا',              color: '#1A1F71', icon: '💳' },
  { id: 'mastercard', labelFr: 'Mastercard',          labelAr: 'ماستركارد',         color: '#EB001B', icon: '💳' },
  { id: 'cashplus',   labelFr: 'Cash Plus',           labelAr: 'كاش بلاس',         color: '#E63946', icon: '💰' },
];

const SECURITY_BADGES = [
  {
    icon:    Lock,
    color:   '#059669',
    titleFr: 'SSL 256-bit',
    titleAr: 'SSL 256-bit',
    descFr:  'Connexion chiffrée',
    descAr:  'اتصال مشفر',
  },
  {
    icon:    Shield,
    color:   '#2563EB',
    titleFr: 'Paiement sécurisé',
    titleAr: 'دفع آمن',
    descFr:  'Chiffrement bancaire',
    descAr:  'تشفير مصرفي',
  },
  {
    icon:    CreditCard,
    color:   '#7C3AED',
    titleFr: '3D Secure',
    titleAr: '3D Secure',
    descFr:  'Double authentification',
    descAr:  'مصادقة مزدوجة',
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
          {isAr ? 'دفع آمن' : 'Paiement sécurisé'}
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
        {isAr ? 'الدفع الآمن — ثقة 100٪' : 'Paiement sécurisé — Confiance 100%'}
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

      {/* Payment methods */}
      <div>
        <p className="text-[11px] font-bold text-[var(--color-text-subtle)] uppercase tracking-wide mb-2">
          {isAr ? 'طرق الدفع المقبولة' : 'Modes de paiement acceptés'}
        </p>
        <div className="flex flex-wrap gap-2">
          {METHODS.map(m => (
            <div
              key={m.id}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[12px] font-bold"
              style={{ color: m.color, borderColor: m.color + '50', background: m.color + '10' }}
            >
              <span aria-hidden="true">{m.icon}</span>
              {isAr ? m.labelAr : m.labelFr}
            </div>
          ))}
        </div>
      </div>

      {/* Assurance text */}
      <p className="mt-4 text-[11px] text-[var(--color-text-subtle)] leading-relaxed">
        {isAr
          ? 'جميع معاملاتكم محمية بتشفير SSL 256-bit. بياناتكم لا تُخزَّن أبداً.'
          : 'Toutes vos transactions sont protégées par un chiffrement SSL 256-bit. Vos données ne sont jamais stockées.'}
      </p>
    </div>
  );
}
