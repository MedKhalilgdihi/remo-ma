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

const DEFAULT_STATS: Stat[] = [
  { valueFr: '50K+',  valueAr: '+50K',  labelFr: 'Clients satisfaits',      labelAr: 'عميل راضٍ' },
  { valueFr: '15K+',  valueAr: '+15K',  labelFr: 'Produits disponibles',     labelAr: 'منتج متاح' },
  { valueFr: '2–4j',  valueAr: '2–4 أيام', labelFr: 'Livraison partout au Maroc', labelAr: 'توصيل في كل المغرب' },
  { valueFr: '4.8★',  valueAr: '4.8★',  labelFr: 'Note moyenne clients',    labelAr: 'تقييم متوسط العملاء' },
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
