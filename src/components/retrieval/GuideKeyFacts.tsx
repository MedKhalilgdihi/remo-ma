/**
 * components/retrieval/GuideKeyFacts.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Server component — answer-first "En bref" summary for buying guides.
 *
 * Why: AI answer engines extract and cite concise, factual passages, and
 * weight the top of a page most. This block states the guide's conclusions
 * (essential criteria, budget ranges, number of tested picks, freshness,
 * author) in one scannable list, right after the intro.
 *
 * It summarises data shown later on the page — it does not duplicate the FAQ
 * (the previous "Réponses rapides" block repeated the first FAQ answers).
 */

import { cn } from '@/lib/utils';
import type { BuyingGuide } from '@/lib/eeat/types';

interface GuideKeyFactsProps {
  guide:       BuyingGuide;
  locale:      string;
  authorName?: string;
  className?:  string;
}

function fmt(n: number): string {
  return n.toLocaleString('fr-FR');
}

export default function GuideKeyFacts({ guide, locale, authorName, className }: GuideKeyFactsProps) {
  const isAr = locale === 'ar';

  const essentials = guide.criteria
    .filter(c => c.importance === 'essential')
    .map(c => (isAr ? c.titleAr : c.titleFr));

  const budgets = guide.budgets.map(b => {
    const label = isAr ? b.labelAr : b.labelFr;
    if (b.maxMad === null) {
      return isAr ? `${label} (${fmt(b.minMad)} درهم فأكثر)` : `${label} (${fmt(b.minMad)} MAD et plus)`;
    }
    return isAr
      ? `${label} (${fmt(b.minMad)}–${fmt(b.maxMad)} درهم)`
      : `${label} (${fmt(b.minMad)}–${fmt(b.maxMad)} MAD)`;
  });

  const updated = new Date(guide.updatedAt).toLocaleDateString(isAr ? 'ar-MA' : 'fr-FR');

  const rows: { label: string; value: string }[] = [
    ...(essentials.length
      ? [{ label: isAr ? 'المعايير الأساسية' : 'Critères essentiels', value: essentials.join(isAr ? '، ' : ', ') }]
      : []),
    ...(budgets.length
      ? [{ label: isAr ? 'الميزانيات' : 'Budgets', value: budgets.join(' · ') }]
      : []),
    ...(guide.picks.length
      ? [{
          label: isAr ? 'اختيارات التحرير' : 'Sélection',
          value: isAr
            ? `${guide.picks.length} منتجات مختارة من طرف فريق التحرير`
            : `${guide.picks.length} produits recommandés par la rédaction`,
        }]
      : []),
    {
      label: isAr ? 'آخر تحديث' : 'Mis à jour',
      value: authorName ? `${updated} — ${authorName}` : updated,
    },
  ];

  return (
    <section
      aria-labelledby="key-facts-heading"
      data-speakable="summary"
      className={cn(
        'rounded-[var(--radius-lg)] border border-[var(--color-surface-border)]',
        'bg-[var(--color-surface-card)] p-4 sm:p-5',
        className,
      )}
    >
      <h2
        id="key-facts-heading"
        className="text-[15px] font-bold text-[var(--color-text-primary)] mb-3"
      >
        {isAr ? 'باختصار' : 'En bref'}
      </h2>
      <dl className="space-y-2">
        {rows.map(row => (
          <div key={row.label} className="flex flex-col sm:flex-row sm:gap-3 text-[13px] leading-relaxed">
            <dt className="font-semibold text-[var(--color-text-primary)] sm:w-[150px] flex-none">
              {row.label}
            </dt>
            <dd className="text-[var(--color-text-secondary)]">{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
