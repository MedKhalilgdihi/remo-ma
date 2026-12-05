/**
 * WarrantyCard — Warranty & return policy explainer.
 *
 * Clearly communicates warranty terms, return windows and SAV contacts.
 * Key E-E-A-T trust signal — reduces purchase anxiety.
 */

import { ShieldCheck, RefreshCw, Phone, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { RETURN_WINDOW_DAYS, daysFr, withinDaysAr } from '@/lib/geo/facts';

interface WarrantyCardProps {
  locale:           string;
  className?:       string;
  /** Warranty months — default 12, Apple 24 */
  warrantyMonths?:  number;
  brand?:           string;
  /** Compact for product page panel */
  compact?:         boolean;
}

export default function WarrantyCard({
  locale, className, warrantyMonths = 12, brand, compact = false,
}: WarrantyCardProps) {
  const isAr = locale === 'ar';

  const warrantyLabel = isAr
    ? `ضمان ${warrantyMonths} شهراً${brand ? ` ${brand}` : ''}`
    : `Garantie ${warrantyMonths} mois${brand ? ` ${brand}` : ''}`;

  const items = [
    {
      icon:    ShieldCheck,
      color:   '#16A34A',
      titleFr: warrantyLabel,
      titleAr: warrantyLabel,
      descFr:  `Garantie constructeur officielle ${warrantyMonths} mois. Couvre les défauts de fabrication et pannes matérielles.`,
      descAr:  `ضمان الشركة المصنعة الرسمي ${warrantyMonths} شهراً. يغطي عيوب التصنيع والأعطال المادية.`,
    },
    {
      icon:    RefreshCw,
      color:   '#2563EB',
      // Return window from lib/geo/facts.ts (single source of truth)
      titleFr: `Retour gratuit ${daysFr(RETURN_WINDOW_DAYS)}`,
      titleAr: `إرجاع مجاني ${withinDaysAr(RETURN_WINDOW_DAYS)}`,
      descFr:  'Produit non conforme ou changement d\'avis ? Retour gratuit, remboursement complet sous 5 jours ouvrés.',
      descAr:  'منتج غير مطابق أو تغيير رأي؟ إرجاع مجاني، استرداد كامل خلال 5 أيام عمل.',
    },
    {
      icon:    Phone,
      color:   '#7C3AED',
      titleFr: 'SAV réactif',
      titleAr: 'خدمة ما بعد البيع الفعّالة',
      descFr:  'Équipe support disponible 7j/7 par WhatsApp et téléphone. Réponse en moins de 2h.',
      descAr:  'فريق الدعم متاح 7 أيام/7 عبر واتساب والهاتف. رد في أقل من ساعتين.',
    },
    {
      icon:    Clock,
      color:   '#D97706',
      titleFr: 'Prise en charge rapide',
      titleAr: 'معالجة سريعة',
      descFr:  'Panne sous garantie ? Enlèvement à domicile, réparation ou échange en 5-10 jours ouvrés.',
      descAr:  'عطل ضمن فترة الضمان؟ استلام من المنزل، إصلاح أو استبدال خلال 5-10 أيام عمل.',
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
          <ShieldCheck size={14} className="text-[#16A34A] flex-none" />
          <span className="text-[12px] font-bold text-[var(--color-text-primary)]">
            {warrantyLabel}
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
        <ShieldCheck size={16} className="text-white" />
        <span className="text-[13px] font-bold text-white">
          {isAr ? 'الضمان وسياسة الإرجاع' : 'Garantie & politique de retour'}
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
