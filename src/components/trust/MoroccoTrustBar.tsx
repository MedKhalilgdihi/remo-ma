/**
 * MoroccoTrustBar — horizontal scrolling marquee of Morocco-specific trust signals.
 * RSC — no 'use client'. CSS-only marquee animation. Zero JS on client.
 */
import { getLocale } from 'next-intl/server';
import { cn } from '@/lib/utils';

interface TrustSignal {
  fr:   string;
  ar:   string;
  icon: string;
}

const SIGNALS: TrustSignal[] = [
  { icon: '\uD83C\uDDF2\uD83C\uDDE6', fr: 'Marque marocaine',         ar: 'علامة تجارية مغربية' },
  { icon: '\u2605',                       fr: 'Noté 4.9 / 5',             ar: 'تقييم 4.9 / 5'       },
  { icon: '\uD83D\uDCE6',               fr: '50 000+ livraisons',        ar: '+50,000 توصيلة'      },
  { icon: '\uD83D\uDD12',               fr: 'CMI certifié',              ar: 'معتمد CMI'            },
  { icon: '\uD83D\uDCF1',               fr: 'Support WhatsApp 7j / 7',   ar: 'دعم واتساب 7 أيام'   },
  { icon: '\uD83D\uDCB0',               fr: 'Paiement à la livraison',   ar: 'الدفع عند الاستلام'  },
  { icon: '\uD83D\uDD04',               fr: 'Retour gratuit 7 jours',    ar: 'إرجاع مجاني 7 أيام'  },
  { icon: '\uD83D\uDE9A',               fr: 'Livraison 2–4 jours',       ar: 'توصيل 2–4 أيام'      },
];

interface MoroccoTrustBarProps {
  className?: string;
}

export default async function MoroccoTrustBar({ className }: MoroccoTrustBarProps) {
  const locale = await getLocale();
  const isRTL  = locale === 'ar';
  const doubled = [...SIGNALS, ...SIGNALS];

  return (
    <div
      className={cn(
        'overflow-hidden bg-[var(--color-surface-warm)]',
        'border-b border-[var(--color-surface-border)] py-2',
        className,
      )}
      aria-hidden="true"
    >
      <ul
        className={cn(
          'flex items-center gap-8 whitespace-nowrap will-change-transform',
          isRTL ? 'animate-marquee-rtl' : 'animate-marquee',
        )}
        style={{ width: 'max-content' }}
      >
        {doubled.map((signal, i) => (
          <li
            key={i}
            className="inline-flex items-center gap-1.5 flex-none text-[11px] font-medium text-[var(--color-text-muted)]"
          >
            <span className="text-[13px] leading-none" role="img" aria-hidden="true">
              {signal.icon}
            </span>
            {isRTL ? signal.ar : signal.fr}
            <span className="mx-3 text-[var(--color-surface-border)] text-base font-light select-none">
              ·
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
