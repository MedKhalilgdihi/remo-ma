'use client';

/**
 * ProductTabs — Description / Caractéristiques / Compatibilité / FAQ tab panel.
 *
 * GEO (Dec 2026): EVERY panel is rendered in the server HTML; inactive ones
 * only get the `hidden` attribute. AI crawlers (GPTBot, ClaudeBot,
 * PerplexityBot…) do not execute JavaScript — with conditional rendering they
 * only ever saw the Description tab, never the specs or the FAQ answers.
 * Pattern follows the WAI-ARIA tabs model (tab ↔ tabpanel linked by ids).
 */

import { useState } from 'react';
import { cn }       from '@/lib/utils';
import type { Product }            from '@/types';
import type { CompatibilityBlock } from '@/lib/retrieval/types';
import type { AnswerNode }         from '@/lib/retrieval/types';

// ─── Props ────────────────────────────────────────────────────────────────────

interface ProductTabsProps {
  product:        Product;
  isRTL:          boolean;
  compatibility?: CompatibilityBlock;
  answerNodes?:   AnswerNode[];
}

type TabId = 'description' | 'details' | 'compatibility' | 'faq';

export default function ProductTabs({
  product,
  isRTL,
  compatibility,
  answerNodes,
}: ProductTabsProps) {
  const description = isRTL ? product.description.ar : product.description.fr;
  const faqNodes    = (answerNodes ?? []).filter(n => n.confidence !== 'low');

  const details: { label: string; value: string }[] = [
    product.brand && { label: isRTL ? 'العلامة التجارية' : 'Marque', value: product.brand },
    product.sku   && { label: isRTL ? 'المرجع' : 'Référence', value: product.sku },
    product.weight != null && { label: isRTL ? 'الوزن' : 'Poids', value: `${product.weight} kg` },
    product.category && {
      label: isRTL ? 'الفئة' : 'Catégorie',
      value: isRTL ? product.category.name.ar : product.category.name.fr,
    },
  ].filter(Boolean) as { label: string; value: string }[];

  const tabs: { id: TabId; label: string }[] = [
    { id: 'description', label: isRTL ? 'الوصف' : 'Description' },
    { id: 'details',     label: isRTL ? 'المواصفات' : 'Caractéristiques' },
    ...(compatibility ? [{ id: 'compatibility' as TabId, label: isRTL ? 'التوافق' : 'Compatibilité' }] : []),
    ...(faqNodes.length ? [{ id: 'faq' as TabId, label: isRTL ? 'أسئلة وأجوبة' : 'FAQ' }] : []),
  ];

  const [active, setActive] = useState<TabId>('description');

  return (
    <div>
      <div
        className={cn(
          'flex gap-2 border-b border-[var(--color-surface-border)]',
          isRTL && 'flex-row-reverse',
        )}
        role="tablist"
      >
        {tabs.map(tab => (
          <button
            key={tab.id}
            id={`tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={active === tab.id}
            aria-controls={`panel-${tab.id}`}
            onClick={() => setActive(tab.id)}
            className={cn(
              'relative px-4 py-3',
              'text-[13.5px] font-semibold leading-none',
              'transition-colors duration-150 whitespace-nowrap',
              active === tab.id
                ? 'text-[var(--color-text-primary)]'
                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]',
            )}
          >
            {tab.label}
            {active === tab.id && (
              <span
                className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--color-text-primary)] rounded-full"
                aria-hidden="true"
              />
            )}
          </button>
        ))}
      </div>

      {/* ── Description ─────────────────────────────────────────────── */}
      <div
        id="panel-description"
        role="tabpanel"
        aria-labelledby="tab-description"
        hidden={active !== 'description'}
        className="py-6"
      >
        <div
          className={cn(
            'text-[14px] leading-[1.85] text-[var(--color-text-muted)]',
            'max-w-[68ch]',
            isRTL && 'text-right mr-auto',
            '[&_p]:mb-5 [&_p]:block',
            '[&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-4 [&_ul]:space-y-1.5',
            '[&_li]:leading-[1.7]',
            '[&_strong]:text-[var(--color-text-primary)] [&_strong]:font-semibold',
            '[&_h3]:text-[15px] [&_h3]:font-bold [&_h3]:text-[var(--color-text-primary)] [&_h3]:mb-3 [&_h3]:mt-6',
            '[&_br]:block [&_br]:mb-2',
          )}
          dangerouslySetInnerHTML={{
            __html: description || (isRTL ? 'لا يوجد وصف متاح.' : 'Aucune description disponible.'),
          }}
        />
      </div>

      {/* ── Caractéristiques ────────────────────────────────────────── */}
      <div
        id="panel-details"
        role="tabpanel"
        aria-labelledby="tab-details"
        hidden={active !== 'details'}
        className="py-6"
      >
        <dl
          className={cn(
            'grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-0',
            'max-w-[560px]',
            isRTL && 'text-right',
          )}
        >
          {details.length > 0 ? details.map(({ label, value }) => (
            <div
              key={label}
              className={cn(
                'flex items-baseline justify-between',
                'border-b border-[var(--color-surface-border)]',
                'py-3 gap-4',
                isRTL && 'flex-row-reverse',
              )}
            >
              <dt className="text-[12.5px] font-semibold uppercase tracking-[0.06em] text-[var(--color-text-muted)] flex-none">
                {label}
              </dt>
              <dd className="text-[13.5px] font-medium text-[var(--color-text-primary)] text-right">
                {value}
              </dd>
            </div>
          )) : (
            <p className="text-[13.5px] text-[var(--color-text-muted)] col-span-2">
              {isRTL ? 'لا توجد مواصفات متاحة.' : 'Aucune caractéristique disponible.'}
            </p>
          )}
        </dl>
      </div>

      {/* ── Compatibilité (only when a verified block is passed) ─────── */}
      {compatibility && (
        <div
          id="panel-compatibility"
          role="tabpanel"
          aria-labelledby="tab-compatibility"
          hidden={active !== 'compatibility'}
          className="py-6"
        >
          <CompatibilityTabContent block={compatibility} isRTL={isRTL} />
        </div>
      )}

      {/* ── FAQ — always in the HTML for non-JS AI crawlers ────────────── */}
      {faqNodes.length > 0 && (
        <div
          id="panel-faq"
          role="tabpanel"
          aria-labelledby="tab-faq"
          hidden={active !== 'faq'}
          className="py-6"
        >
          <FAQTabContent nodes={faqNodes} isRTL={isRTL} />
        </div>
      )}
    </div>
  );
}

function CompatibilityTabContent({
  block,
  isRTL,
}: {
  block: CompatibilityBlock;
  isRTL: boolean;
}) {
  const summary = isRTL ? block.summaryAr : block.summaryFr;

  const byBrand: Record<string, typeof block.compatibleWith> = {};
  for (const entry of block.compatibleWith) {
    if (!byBrand[entry.brand]) byBrand[entry.brand] = [];
    byBrand[entry.brand].push(entry);
  }

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'}>
      <p
        className={cn(
          'text-[13px] text-[var(--color-text-muted)] leading-[1.7] mb-5',
          'p-3 bg-[var(--color-surface-muted)] rounded-lg border border-[var(--color-surface-border)]',
          isRTL && 'text-right',
        )}
      >
        <span className="font-semibold text-[var(--color-text-primary)]">
          {isRTL ? 'ملخص التوافق: ' : 'Compatibilité : '}
        </span>
        {summary}
      </p>

      <div className="space-y-5">
        {Object.entries(byBrand).map(([brand, entries]) => (
          <div key={brand}>
            <p
              className={cn(
                'text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-subtle)] mb-2',
                isRTL && 'text-right',
              )}
            >
              {brand}
            </p>
            <div className={cn('flex flex-wrap gap-2', isRTL && 'justify-end')}>
              {entries.map(entry => (
                <span
                  key={entry.deviceName}
                  className={cn(
                    'inline-flex items-center gap-1.5',
                    'px-3 py-1.5 rounded-lg text-[12px] font-medium border',
                    entry.isConfirmed
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-[var(--color-surface-muted)] border-[var(--color-surface-border)] text-[var(--color-text-muted)]',
                  )}
                >
                  {entry.isConfirmed && (
                    <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                      <path
                        d="M2 6l3 3 5-5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                  {isRTL ? entry.deviceNameAr : entry.deviceName}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <p
        className={cn(
          'text-[11px] text-[var(--color-text-subtle)] mt-5 leading-[1.6]',
          isRTL && 'text-right',
        )}
      >
        {isRTL
          ? 'ملاحظة: التوافق مذكور على سبيل الإرشاد. تحقق دائماً من المواصفات الدقيقة.'
          : 'Note : la compatibilité est indiquée à titre indicatif. Vérifiez les spécifications exactes sur la fiche produit.'}
      </p>
    </div>
  );
}

function FAQTabContent({
  nodes,
  isRTL,
}: {
  nodes: AnswerNode[];
  isRTL: boolean;
}) {
  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="divide-y divide-[var(--color-surface-border)] border border-[var(--color-surface-border)] rounded-xl overflow-hidden"
    >
      {nodes.map(node => {
        const question = isRTL ? node.questionAr : node.questionFr;
        const answer   = isRTL ? node.answerAr   : node.answerFr;
        return (
          <div key={node.id} className="bg-white px-4 py-3.5">
            <h3
              className={cn(
                'font-semibold text-[13px] text-[var(--color-text-primary)] mb-1.5',
                isRTL && 'text-right',
              )}
            >
              <span
                className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[var(--color-brand)] text-white text-[10px] font-bold mr-2 align-middle"
                aria-hidden="true"
              >
                Q
              </span>
              {question}
            </h3>
            <p
              className={cn(
                'text-[12.5px] text-[var(--color-text-muted)] leading-[1.7] pl-7',
                isRTL && 'text-right pr-7 pl-0',
              )}
            >
              {answer}
            </p>
          </div>
        );
      })}
    </div>
  );
}
