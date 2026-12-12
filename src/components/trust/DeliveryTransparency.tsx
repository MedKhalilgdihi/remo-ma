/**
 * DeliveryTransparency — Step-by-step delivery flow explainer.
 *
 * Shows the order → delivery journey using only the owner's stated policies.
 */

import { Package, Truck, MapPin, CheckCircle, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { RETURN_WINDOW_DAYS, DELIVERY_DAYS_TYPICAL, daysFr, daysAr, withinDaysAr } from '@/lib/geo/facts';

interface DeliveryTransparencyProps {
  locale:      string;
  className?:  string;
  /** Compact: horizontal pills (product page) vs full vertical flow (checkout) */
  compact?:    boolean;
  cityName?:   string;      // personalised city name if known
  deliveryTime?: string;    // e.g. "24-48h" from LSO city data
}

interface Step {
  icon:    React.ComponentType<{ size?: number; className?: string }>;
  titleFr: string;
  titleAr: string;
  descFr:  string;
  descAr:  string;
  timeFr:  string;
  timeAr:  string;
  color:   string;
}

const { min: DAYS_MIN, max: DAYS_MAX } = DELIVERY_DAYS_TYPICAL;

/**
 * Only what the owner states (lib/geo/facts.ts). Removed Dec 2026, no source:
 * "SMS de suivi automatique", "le livreur vous contacte", "le jour même",
 * "24h – 96h selon votre ville".
 */
const STEPS: Step[] = [
  {
    icon:    Package,
    titleFr: 'Commande',
    titleAr: 'الطلب',
    descFr:  'Vous commandez en ligne, sans rien payer à l\'avance.',
    descAr:  'تطلب عبر الموقع دون أن تدفع أي شيء مسبقاً.',
    timeFr:  'En ligne',
    timeAr:  'عبر الموقع',
    color:   '#7C3AED',
  },
  {
    icon:    Truck,
    titleFr: 'Livraison',
    titleAr: 'التوصيل',
    descFr:  `Partout au Maroc, en ${DAYS_MIN} à ${DAYS_MAX} jours en moyenne.`,
    descAr:  `إلى جميع أنحاء المغرب، خلال ${DAYS_MIN} إلى ${DAYS_MAX} أيام في المتوسط.`,
    timeFr:  `${DAYS_MIN}-${DAYS_MAX} jours`,
    timeAr:  `${DAYS_MIN}-${DAYS_MAX} أيام`,
    color:   '#D97706',
  },
  {
    icon:    MapPin,
    titleFr: 'Paiement à la livraison',
    titleAr: 'الدفع عند الاستلام',
    descFr:  'Vous payez en espèces à la réception de votre commande.',
    descAr:  'تدفع نقداً عند استلام طلبك.',
    timeFr:  'À la réception',
    timeAr:  'عند الاستلام',
    color:   '#059669',
  },
  {
    icon:    CheckCircle,
    titleFr: 'Retour gratuit',
    titleAr: 'إرجاع مجاني',
    // Return window from lib/geo/facts.ts (single source of truth)
    descFr:  `Retour gratuit sous ${daysFr(RETURN_WINDOW_DAYS)} à compter de la livraison, produit non utilisé et complet.`,
    descAr:  `إرجاع مجاني ${withinDaysAr(RETURN_WINDOW_DAYS)} من التسليم، إذا كان المنتج غير مستعمل وكاملاً.`,
    timeFr:  `Retour ${daysFr(RETURN_WINDOW_DAYS)}`,
    timeAr:  `إرجاع ${daysAr(RETURN_WINDOW_DAYS)}`,
    color:   '#16A34A',
  },
];

export default function DeliveryTransparency({
  locale, className, compact = false, cityName, deliveryTime,
}: DeliveryTransparencyProps) {
  const isAr = locale === 'ar';

  const personalizedStep = deliveryTime && cityName
    ? (isAr
        ? `التوصيل إلى ${cityName}: ${deliveryTime}`
        : `Livraison à ${cityName} : ${deliveryTime}`)
    : null;

  if (compact) {
    return (
      <div
        className={cn('w-full', className)}
        dir={isAr ? 'rtl' : 'ltr'}
      >
        <div className="flex items-center gap-0 overflow-x-auto scrollbar-none">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <div key={i} className="flex items-center flex-none">
                <div className="flex flex-col items-center gap-1 px-2">
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center"
                    style={{ background: step.color + '15', border: `1.5px solid ${step.color}` }}
                  >
                    <span style={{ color: step.color }}><Icon size={12} /></span>
                  </div>
                  <span className="text-[9px] font-bold text-[var(--color-text-subtle)] whitespace-nowrap">
                    {isAr ? step.timeAr : step.timeFr}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className="w-6 h-px bg-[var(--color-surface-border)] flex-none" />
                )}
              </div>
            );
          })}
        </div>
        {personalizedStep && (
          <div className="mt-2 flex items-center gap-1.5 text-[11px] font-bold text-[#059669]">
            <Clock size={10} />
            {personalizedStep}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={cn('w-full', className)} dir={isAr ? 'rtl' : 'ltr'}>
      <h3 className="text-[15px] font-bold text-[var(--color-text-primary)] mb-5">
        {isAr ? 'كيف يعمل التوصيل؟' : 'Comment fonctionne la livraison ?'}
      </h3>

      <ol className="space-y-0">
        {STEPS.map((step, i) => {
          const Icon = step.icon;
          const isLast = i === STEPS.length - 1;

          return (
            <li key={i} className="flex gap-4">
              {/* Timeline track */}
              <div className="flex flex-col items-center flex-none">
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center shadow-sm"
                  style={{ background: step.color + '15', border: `2px solid ${step.color}` }}
                >
                  <span style={{ color: step.color }}><Icon size={16} /></span>
                </div>
                {!isLast && (
                  <div className="w-px flex-1 my-1 bg-[var(--color-surface-border)] min-h-[24px]" />
                )}
              </div>

              {/* Content */}
              <div className={cn('flex-1 pb-5', isLast && 'pb-0')}>
                <div className="flex items-center gap-2 mb-0.5">
                  <h4 className="text-[13px] font-bold text-[var(--color-text-primary)]">
                    {isAr ? step.titleAr : step.titleFr}
                  </h4>
                  <span
                    className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                    style={{ color: step.color, background: step.color + '15' }}
                  >
                    {isAr ? step.timeAr : step.timeFr}
                  </span>
                </div>
                <p className="text-[12px] text-[var(--color-text-secondary)] leading-relaxed">
                  {isAr ? step.descAr : step.descFr}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      {/* Personalised ETA */}
      {personalizedStep && (
        <div className="mt-4 flex items-center gap-2 px-4 py-3 rounded-[var(--radius-lg)] bg-[#059669]/10 border border-[#059669]/30">
          <Clock size={14} className="text-[#059669] flex-none" />
          <span className="text-[13px] font-bold text-[#059669]">{personalizedStep}</span>
        </div>
      )}
    </div>
  );
}
