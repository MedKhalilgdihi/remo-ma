/**
 * CODExplainer — "Comment fonctionne le paiement à la livraison ?" explainer.
 *
 * Demystifies COD for first-time buyers. Every step comes from the owner's
 * stated policies (lib/geo/facts.ts). Removed Dec 2026, no source: "le livreur
 * vous contacte", "SMS de suivi", "inspectez avant de payer / droit de
 * refuser", "la façon la plus sûre de commander au Maroc".
 * Full FR + AR bilingual.
 */

import { Banknote, RotateCcw, Truck, CheckSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  DELIVERY_DAYS_TYPICAL,
  RETURN_WINDOW_DAYS,
  daysFr,
  withinDaysAr,
} from '@/lib/geo/facts';

interface CODExplainerProps {
  locale:     string;
  className?: string;
  /** Show as inline inline accordion vs full block */
  inline?:    boolean;
}

const { min: DAYS_MIN, max: DAYS_MAX } = DELIVERY_DAYS_TYPICAL;

const COD_STEPS = [
  {
    icon:    CheckSquare,
    color:   '#7C3AED',
    stepFr:  '1. Passez commande',
    stepAr:  '1. اطلب',
    descFr:  'Choisissez vos produits et validez la commande : aucune carte bancaire n\'est demandée.',
    descAr:  'اختر منتجاتك وأكّد الطلب: لا نطلب أي بطاقة بنكية.',
  },
  {
    icon:    Truck,
    color:   '#2563EB',
    stepFr:  '2. Livraison chez vous',
    stepAr:  '2. التوصيل إليك',
    descFr:  `Partout au Maroc, en ${DAYS_MIN} à ${DAYS_MAX} jours en moyenne.`,
    descAr:  `إلى جميع أنحاء المغرب، خلال ${DAYS_MIN} إلى ${DAYS_MAX} أيام في المتوسط.`,
  },
  {
    icon:    Banknote,
    color:   '#059669',
    stepFr:  '3. Payez en espèces',
    stepAr:  '3. ادفع نقداً',
    descFr:  'Vous payez au moment de la livraison, pas avant.',
    descAr:  'تدفع لحظة التسليم، وليس قبل ذلك.',
  },
];

export default function CODExplainer({ locale, className, inline = false }: CODExplainerProps) {
  const isAr = locale === 'ar';

  if (inline) {
    return (
      <div
        className={cn(
          'rounded-[var(--radius-lg)] bg-[#059669]/10 border border-[#059669]/30',
          'px-4 py-3',
          className,
        )}
        dir={isAr ? 'rtl' : 'ltr'}
      >
        <div className="flex items-center gap-2 mb-2">
          <Banknote size={14} className="text-[#059669] flex-none" />
          <span className="text-[12px] font-bold text-[#059669]">
            {isAr ? 'الدفع عند الاستلام — بدون بطاقة' : 'Paiement à la livraison — sans carte'}
          </span>
        </div>
        <p className="text-[11px] text-[var(--color-text-secondary)] leading-relaxed">
          {isAr
            ? `ادفع عند استلام طلبك. إرجاع مجاني ${withinDaysAr(RETURN_WINDOW_DAYS)} من التسليم.`
            : `Payez à la réception de votre commande. Retour gratuit sous ${daysFr(RETURN_WINDOW_DAYS)} après la livraison.`}
        </p>
      </div>
    );
  }

  return (
    <div className={cn('w-full', className)} dir={isAr ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="flex items-center gap-2 mb-5">
        <div className="w-9 h-9 rounded-full bg-[#059669]/15 flex items-center justify-center">
          <Banknote size={18} className="text-[#059669]" />
        </div>
        <div>
          <h3 className="text-[15px] font-bold text-[var(--color-text-primary)]">
            {isAr ? 'كيف يعمل الدفع عند الاستلام؟' : 'Comment fonctionne le paiement à la livraison ?'}
          </h3>
          <p className="text-[11px] text-[var(--color-text-subtle)]">
            {isAr ? 'لا تدفع إلا عند استلام طلبك' : 'Vous ne payez qu\'à la réception de votre commande'}
          </p>
        </div>
      </div>

      {/* Steps */}
      <ol className="space-y-3 mb-5">
        {COD_STEPS.map((step, i) => {
          const Icon = step.icon;
          return (
            <li
              key={i}
              className="flex items-start gap-3 p-3.5 rounded-[var(--radius-lg)] bg-[var(--color-surface-card)] border border-[var(--color-surface-border)]"
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center flex-none"
                style={{ background: step.color + '15' }}
              >
                <Icon size={15} style={{ color: step.color }} />
              </div>
              <div>
                <p className="text-[12px] font-bold text-[var(--color-text-primary)] mb-0.5">
                  {isAr ? step.stepAr : step.stepFr}
                </p>
                <p className="text-[11px] text-[var(--color-text-secondary)] leading-relaxed">
                  {isAr ? step.descAr : step.descFr}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      {/* Returns footer (owner's return policy) */}
      <div className="flex items-start gap-2 p-3 rounded-[var(--radius-lg)] bg-[#059669]/10">
        <RotateCcw size={14} className="text-[#059669] flex-none mt-0.5" />
        <p className="text-[11px] font-semibold text-[#059669] leading-relaxed">
          {isAr
            ? `منتج لا يناسبك؟ يمكنك إرجاعه مجاناً ${withinDaysAr(RETURN_WINDOW_DAYS)} من التسليم، إذا لم يُستعمل وكان كاملاً بملحقاته.`
            : `Un produit ne vous convient pas ? Retour gratuit sous ${daysFr(RETURN_WINDOW_DAYS)} après la livraison, s'il n'a pas été utilisé et qu'il est complet.`}
        </p>
      </div>
    </div>
  );
}
