/**
 * CODExplainer — "Comment fonctionne le paiement à la livraison ?" explainer.
 *
 * Demystifies COD for first-time buyers — critical for conversion in Morocco
 * where ~70% of transactions are COD and buyer anxiety is high.
 * Full FR + AR bilingual.
 */

import { Banknote, ShieldCheck, Truck, CheckSquare } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CODExplainerProps {
  locale:     string;
  className?: string;
  /** Show as inline inline accordion vs full block */
  inline?:    boolean;
}

const COD_STEPS = [
  {
    icon:    CheckSquare,
    color:   '#7C3AED',
    stepFr:  '1. Passez commande',
    stepAr:  '1. اطلب',
    descFr:  'Sélectionnez vos produits et choisissez "Paiement à la livraison" — sans carte bancaire requise.',
    descAr:  'اختر منتجاتك واختر "الدفع عند الاستلام" — لا بطاقة بنكية مطلوبة.',
  },
  {
    icon:    Truck,
    color:   '#2563EB',
    stepFr:  '2. Livraison à votre porte',
    stepAr:  '2. التوصيل إلى بابك',
    descFr:  'Notre livreur vous contacte avant d\'arriver. Vous recevez un SMS de suivi.',
    descAr:  'يتصل بكم المُوصِّل قبل الوصول. تتلقون رسالة SMS للتتبع.',
  },
  {
    icon:    ShieldCheck,
    color:   '#D97706',
    stepFr:  '3. Vérifiez le colis',
    stepAr:  '3. افحص الطرد',
    descFr:  'Inspectez le produit en présence du livreur avant de payer. Vous avez le droit de refuser.',
    descAr:  'افحص المنتج بحضور المُوصِّل قبل الدفع. لديك الحق في الرفض.',
  },
  {
    icon:    Banknote,
    color:   '#059669',
    stepFr:  '4. Payez en cash',
    stepAr:  '4. ادفع نقداً',
    descFr:  'Payez uniquement si vous êtes satisfait. En espèces, exact si possible.',
    descAr:  'ادفع فقط إذا كنت راضياً. نقداً، بالمبلغ الصحيح إن أمكن.',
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
            ? 'ادفع عند استلام طلبك. افحص المنتج أمام المُوصِّل. لديك الحق في الرفض.'
            : 'Payez à la réception de votre commande. Inspectez le produit devant le livreur. Vous pouvez refuser.'}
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
            {isAr ? 'الطريقة الأكثر أماناً للتسوق عبر الإنترنت في المغرب' : 'La façon la plus sûre de commander en ligne au Maroc'}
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

      {/* Reassurance footer */}
      <div className="flex items-start gap-2 p-3 rounded-[var(--radius-lg)] bg-[#059669]/10">
        <ShieldCheck size={14} className="text-[#059669] flex-none mt-0.5" />
        <p className="text-[11px] font-semibold text-[#059669] leading-relaxed">
          {isAr
            ? 'لا تدفع إلا إذا كنت راضياً تماماً. لديك الحق في الرفض إذا كان المنتج تالفاً أو غير مطابق.'
            : 'Ne payez que si vous êtes entièrement satisfait. Vous avez le droit de refuser si le produit est endommagé ou non conforme.'}
        </p>
      </div>
    </div>
  );
}
