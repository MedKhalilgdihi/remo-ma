'use client';

/**
 * ComparisonTable — Head-to-head product comparison component.
 *
 * Renders scored criteria, spec table, pros/cons, and winner badges.
 * Fully responsive: stacked on mobile, side-by-side on desktop.
 */

import { useState } from 'react';
import Image from 'next/image';
import { Check, X, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ProductComparison } from '@/lib/eeat/types';

interface ComparisonTableProps {
  comparison: ProductComparison;
  locale:     string;
  className?: string;
}

export default function ComparisonTable({
  comparison, locale, className,
}: ComparisonTableProps) {
  const isAr = locale === 'ar';
  const [activeTab, setActiveTab] = useState<'scores' | 'specs' | 'pros-cons'>('scores');

  const tabs = [
    { id: 'scores' as const,    labelFr: 'Notes',      labelAr: 'النقاط'       },
    { id: 'specs' as const,     labelFr: 'Fiche tech', labelAr: 'المواصفات'    },
    { id: 'pros-cons' as const, labelFr: 'Pour & Contre', labelAr: 'الإيجابيات والسلبيات' },
  ];

  const [p1, p2] = comparison.products;

  return (
    <div className={cn('w-full', className)} dir={isAr ? 'rtl' : 'ltr'}>

      {/* ── Products Header ───────────────────────────────────────────────── */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 mb-6">
        {/* Product 1 */}
        <div className="flex flex-col items-center text-center">
          <div className="relative w-20 h-20 mb-2 bg-[var(--color-surface-elevated)] rounded-[var(--radius-lg)] overflow-hidden">
            <Image
              unoptimized src={p1.image} alt={isAr ? p1.nameAr : p1.nameFr} fill className="object-contain p-2" sizes="80px" quality={65} />
          </div>
          <h3 className="text-[13px] font-bold text-[var(--color-text-primary)] leading-tight">{isAr ? p1.nameAr : p1.nameFr}</h3>
          <p className="text-[14px] font-bold text-[var(--color-primary)] mt-1">{p1.priceMad.toLocaleString()} MAD</p>
          <div className="mt-2 text-[20px] font-bold text-[var(--color-text-primary)]">{p1.overallScore}<span className="text-[12px] text-[var(--color-text-subtle)]">/10</span></div>
        </div>

        {/* VS divider */}
        <div className="flex flex-col items-center">
          <div className="w-10 h-10 rounded-full bg-[var(--color-surface-elevated)] border-2 border-[var(--color-surface-border)] flex items-center justify-center">
            <span className="text-[11px] font-black text-[var(--color-text-subtle)]">VS</span>
          </div>
        </div>

        {/* Product 2 */}
        <div className="flex flex-col items-center text-center">
          <div className="relative w-20 h-20 mb-2 bg-[var(--color-surface-elevated)] rounded-[var(--radius-lg)] overflow-hidden">
            <Image
              unoptimized src={p2.image} alt={isAr ? p2.nameAr : p2.nameFr} fill className="object-contain p-2" sizes="80px" quality={65} />
          </div>
          <h3 className="text-[13px] font-bold text-[var(--color-text-primary)] leading-tight">{isAr ? p2.nameAr : p2.nameFr}</h3>
          <p className="text-[14px] font-bold text-[var(--color-primary)] mt-1">{p2.priceMad.toLocaleString()} MAD</p>
          <div className="mt-2 text-[20px] font-bold text-[var(--color-text-primary)]">{p2.overallScore}<span className="text-[12px] text-[var(--color-text-subtle)]">/10</span></div>
        </div>
      </div>

      {/* ── Tabs ──────────────────────────────────────────────────────────── */}
      <div className="flex border-b border-[var(--color-surface-border)] mb-5">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex-1 py-2.5 text-[12px] font-bold transition-colors',
              activeTab === tab.id
                ? 'text-[var(--color-primary)] border-b-2 border-[var(--color-primary)]'
                : 'text-[var(--color-text-subtle)] hover:text-[var(--color-text-primary)]',
            )}
          >
            {isAr ? tab.labelAr : tab.labelFr}
          </button>
        ))}
      </div>

      {/* ── Scores Tab ────────────────────────────────────────────────────── */}
      {activeTab === 'scores' && (
        <div className="space-y-4">
          {comparison.criteria.map(criterion => {
            const s1 = p1.scores[criterion.id] ?? 0;
            const s2 = p2.scores[criterion.id] ?? 0;
            const winner = s1 > s2 ? 'p1' : s2 > s1 ? 'p2' : 'tie';

            return (
              <div key={criterion.id}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[12px] font-semibold text-[var(--color-text-secondary)] flex items-center gap-1">
                    <span aria-hidden="true">{criterion.icon}</span>
                    {isAr ? criterion.labelAr : criterion.labelFr}
                  </span>
                </div>
                <div className="grid grid-cols-[1fr_auto_1fr] gap-2 items-center">
                  {/* P1 score bar */}
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-[var(--color-surface-elevated)] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${s1 * 10}%`,
                          background: winner === 'p1' ? 'var(--color-primary)' : 'var(--color-text-subtle)',
                        }}
                      />
                    </div>
                    <span className={cn('text-[12px] font-bold w-6 text-right', winner === 'p1' && 'text-[#059669]')}>
                      {s1}
                    </span>
                  </div>
                  {/* Center */}
                  <div className="w-4 flex justify-center">
                    {winner !== 'tie' && (
                      <Trophy size={10} className={winner === 'p1' ? 'text-[#059669]' : 'text-[#059669] rotate-180 scale-x-[-1]'} />
                    )}
                  </div>
                  {/* P2 score bar */}
                  <div className="flex items-center gap-2">
                    <span className={cn('text-[12px] font-bold w-6 text-left', winner === 'p2' && 'text-[#059669]')}>
                      {s2}
                    </span>
                    <div className="flex-1 h-2 bg-[var(--color-surface-elevated)] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${s2 * 10}%`,
                          background: winner === 'p2' ? 'var(--color-primary)' : 'var(--color-text-subtle)',
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Specs Tab ─────────────────────────────────────────────────────── */}
      {activeTab === 'specs' && (
        <div className="overflow-x-auto">
          <table className="w-full text-[12px]">
            <tbody>
              {Object.keys({ ...p1.specs, ...p2.specs }).map(key => (
                <tr key={key} className="border-b border-[var(--color-surface-border)]">
                  <td className="py-2 pr-3 font-semibold text-[var(--color-text-secondary)] w-[30%]">{key}</td>
                  <td className="py-2 px-2 text-center font-medium text-[var(--color-text-primary)] w-[35%]">
                    {p1.specs[key] ?? '—'}
                  </td>
                  <td className="py-2 pl-2 text-center font-medium text-[var(--color-text-primary)] w-[35%]">
                    {p2.specs[key] ?? '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Pros/Cons Tab ─────────────────────────────────────────────────── */}
      {activeTab === 'pros-cons' && (
        <div className="grid grid-cols-2 gap-4">
          {[p1, p2].map((product) => {
            const pName = isAr ? product.nameAr : product.nameFr;
            const pros  = isAr ? product.prosAr : product.prosFr;
            const cons  = isAr ? product.consAr : product.consFr;

            return (
              <div key={product.productSlug}>
                <h4 className="text-[11px] font-bold text-[var(--color-text-subtle)] mb-2 uppercase tracking-wide truncate">
                  {pName}
                </h4>
                <ul className="space-y-1.5 mb-3">
                  {pros.map(pro => (
                    <li key={pro} className="flex items-start gap-1.5 text-[12px] text-[var(--color-text-primary)]">
                      <Check size={12} className="text-[#059669] flex-none mt-0.5" />
                      {pro}
                    </li>
                  ))}
                </ul>
                <ul className="space-y-1.5">
                  {cons.map(con => (
                    <li key={con} className="flex items-start gap-1.5 text-[12px] text-[var(--color-text-secondary)]">
                      <X size={12} className="text-[var(--color-error)] flex-none mt-0.5" />
                      {con}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Winners ───────────────────────────────────────────────────────── */}
      <div className="mt-6 space-y-2">
        <h4 className="text-[11px] font-bold text-[var(--color-text-subtle)] uppercase tracking-wide">
          {isAr ? 'الفائز حسب الاستخدام' : 'Gagnant par usage'}
        </h4>
        {comparison.winners.map(w => {
          const winnerProduct = comparison.products.find(p => p.productSlug === w.productSlug);
          const winnerName    = winnerProduct ? (isAr ? winnerProduct.nameAr : winnerProduct.nameFr) : '';

          return (
            <div
              key={isAr ? w.useCase.ar : w.useCase.fr}
              className="flex items-center gap-3 p-3 rounded-[var(--radius-lg)] bg-[var(--color-surface-elevated)]"
            >
              <Trophy size={14} className="text-[#D97706] flex-none" />
              <div className="flex-1 min-w-0">
                <span className="text-[11px] font-bold text-[var(--color-text-subtle)]">
                  {isAr ? w.useCase.ar : w.useCase.fr}
                </span>
                <span className="mx-1.5 text-[var(--color-text-subtle)]">→</span>
                <span className="text-[12px] font-bold text-[var(--color-primary)]">{winnerName}</span>
              </div>
              <p className="text-[11px] text-[var(--color-text-subtle)] text-right max-w-[40%] leading-tight hidden sm:block">
                {isAr ? w.reasonAr : w.reasonFr}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
