/**
 * WarrantyCard — Return policy explainer (the owner's "Politique de retour").
 *
 * Every line comes from the owner's return policy in WordPress, mirrored in
 * lib/geo/facts.ts. Removed Dec 2026, no source: "garantie constructeur
 * officielle 12 mois", "SAV 7j/7, réponse en moins de 2h", "enlèvement à
 * domicile, réparation ou échange en 5-10 jours ouvrés".
 * The component keeps its name so existing imports keep working.
 */

import { RefreshCw, PackageCheck, Banknote, Mail } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  RETURN_WINDOW_DAYS,
  REFUND_DAYS_MAX,
  STORE_IDENTITY,
  daysFr,
  withinDaysAr,
} from '@/lib/geo/facts';

interface WarrantyCardProps {
  locale:     string;
  className?: string;
  /** Compact for product page panel */
  compact?:   boolean;
}

export default function WarrantyCard({
  locale, className, compact = false,
}: WarrantyCardProps) {
  const isAr = locale === 'ar';

  const headline = isAr
    ? `إرجاع مجاني ${withinDaysAr(RETURN_WINDOW_DAYS)}`
    : `Retour gratuit sous ${daysFr(RETURN_WINDOW_DAYS)}`;

  const items = [
    {
      icon:    RefreshCw,
      color:   '#16A34A',
      titleFr: headline,
      titleAr: headline,
      descFr:  'À compter de la livraison, pour un produit non utilisé, dans son état d\'origine et avec tous ses accessoires.',
      descAr:  'من تاريخ التسليم، لمنتج غير مستعمل، في حالته الأصلية ومع كل ملحقاته.',
    },
    {
      icon:    PackageCheck,
      color:   '#2563EB',
      titleFr: 'Changement d\'avis',
      titleAr: 'إذا غيرت رأيك',
      descFr:  'Le produit doit être encore scellé dans son emballage.',
      descAr:  'يجب أن يكون المنتج ما زال مغلقاً في غلافه.',
    },
    {
      icon:    Banknote,
      color:   '#7C3AED',
      titleFr: `Remboursement sous ${daysFr(REFUND_DAYS_MAX)}`,
      titleAr: `استرجاع المبلغ ${withinDaysAr(REFUND_DAYS_MAX)}`,
      descFr:  `Chaque retour est examiné. Le remboursement a lieu au plus tard ${daysFr(REFUND_DAYS_MAX)} après votre demande de retour.`,
      descAr:  `يُفحص كل منتج مُرجع، ويتم استرجاع المبلغ ${withinDaysAr(REFUND_DAYS_MAX)} على الأكثر من طلب الإرجاع.`,
    },
    {
      icon:    Mail,
      color:   '#D97706',
      titleFr: 'Demander un retour',
      titleAr: 'طلب الإرجاع',
      descFr:  `Écrivez-nous à ${STORE_IDENTITY.email} en indiquant votre numéro de commande.`,
      descAr:  `راسلنا على ${STORE_IDENTITY.email} مع ذكر رقم طلبك.`,
    },
  ];

  if (compact) {
    return (
      <div
        className={cn(
          'rounded-[var(--radius-lg)] border border-[var(--color-surface-border)]',
          'bg-[var(--color-surface-card)] p-3',
          className,
        )}
        dir={isAr ? 'rtl' : 'ltr'}
      >
        <div className="flex items-center gap-2 mb-2">
          <RefreshCw size={14} className="text-[#16A34A] flex-none" />
          <span className="text-[12px] font-bold text-[var(--color-text-primary)]">
            {headline}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {items.slice(1).map(item => {
            const Icon = item.icon;
            return (
              <div key={item.titleFr} className="flex items-center gap-1.5">
                <Icon size={11} style={{ color: item.color }} className="flex-none" />
                <span className="text-[10px] font-semibold text-[var(--color-text-secondary)]">
                  {isAr ? item.titleAr : item.titleFr}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn('w-full rounded-[var(--radius-xl)] overflow-hidden', className)}
      dir={isAr ? 'rtl' : 'ltr'}
    >
      {/* Header */}
      <div className="bg-[#16A34A] px-5 py-3 flex items-center gap-2">
        <RefreshCw size={16} className="text-white" />
        <span className="text-[13px] font-bold text-white">
          {isAr ? 'سياسة الإرجاع' : 'Politique de retour'}
        </span>
      </div>

      {/* Items */}
      <div className="bg-[var(--color-surface-card)] border border-[var(--color-surface-border)] border-t-0 rounded-b-[var(--radius-xl)] divide-y divide-[var(--color-surface-border)]">
        {items.map(item => {
          const Icon = item.icon;
          return (
            <div key={item.titleFr} className="flex items-start gap-3 px-5 py-3.5">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center flex-none"
                style={{ background: item.color + '15' }}
              >
                <Icon size={14} style={{ color: item.color }} />
              </div>
              <div>
                <p className="text-[12px] font-bold text-[var(--color-text-primary)] mb-0.5">
                  {isAr ? item.titleAr : item.titleFr}
                </p>
                <p className="text-[11px] text-[var(--color-text-secondary)] leading-relaxed">
                  {isAr ? item.descAr : item.descFr}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
