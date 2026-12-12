/**
 * DarkInterstitial — Full-width dark trust/stat strip.
 *
 * Placed between product sections to:
 * - Create visual breathing rhythm (dark break between white rails)
 * - Reinforce trust signals with bold numbers
 * - Pull the eye and reset attention for next section
 *
 * Commerce psychology: the "pause" that makes the next section feel fresh.
 */

import { cn } from '@/lib/utils';
import { DELIVERY_DAYS_TYPICAL, SHIPPING_FEE_MIN, SHIPPING_FEE_MAX, RETURN_WINDOW_DAYS } from '@/lib/geo/facts';

interface Stat {
  valueFr: string;
  valueAr: string;
  labelFr: string;
  labelAr: string;
}

interface DarkInterstitialProps {
  locale?:     string;
  stats?:     Stat[];
  className?: string;
}

// Facts only (lib/geo/facts.ts). The old defaults (50K+ clients, 15K+
// produits, 4.8★) had no source.
const DEFAULT_STATS: Stat[] = [
  { valueFr: `${DELIVERY_DAYS_TYPICAL.min}–${DELIVERY_DAYS_TYPICAL.max} j`, valueAr: `${DELIVERY_DAYS_TYPICAL.min}–${DELIVERY_DAYS_TYPICAL.max} أيام`, labelFr: 'Livraison partout au Maroc', labelAr: 'توصيل في كل المغرب' },
  { valueFr: `${SHIPPING_FEE_MIN}–${SHIPPING_FEE_MAX} DH`, valueAr: `${SHIPPING_FEE_MIN}–${SHIPPING_FEE_MAX} درهم`, labelFr: 'Frais selon la ville', labelAr: 'الرسوم حسب المدينة' },
  { valueFr: 'COD', valueAr: 'COD', labelFr: 'Paiement à la livraison', labelAr: 'الدفع عند الاستلام' },
  { valueFr: `${RETURN_WINDOW_DAYS} j`, valueAr: `${RETURN_WINDOW_DAYS} أيام`, labelFr: 'Retour gratuit', labelAr: 'إرجاع مجاني' },
];

export default function DarkInterstitial({ stats = DEFAULT_STATS, locale = 'fr', className }: DarkInterstitialProps) {
  const isRTL  = locale === 'ar';

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className={cn('section-remo relative overflow-hidden cv-auto', className)}
      style={{
        background: 'linear-gradient(135deg, var(--color-surface-ink) 0%, #0f1729 100%)',
        borderTop: '1px solid rgba(255,255,255,0.05)',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
      }}
      aria-hidden="true"
    >
      <div className="container-remo">
        <div
          className={cn(
            'grid grid-cols-2 gap-8',
            'sm:grid-cols-4',
            isRTL && 'direction-rtl',
          )}
        >
          {stats.map((stat, i) => {
            const value = isRTL ? stat.valueAr : stat.valueFr;
            const label = isRTL ? stat.labelAr : stat.labelFr;

            return (
              <div
                key={i}
                className={cn(
                  'flex flex-col',
                  isRTL ? 'items-end text-right' : 'items-start',
                )}
              >
                <span
                  className="font-black tracking-[-0.03em] text-white leading-none mb-2"
                  style={{ fontSize: 'clamp(24px, 3.5vw, 36px)' }}
                >
                  {value}
                </span>
                <span className="text-[12px] text-white/40 font-medium leading-snug">
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
