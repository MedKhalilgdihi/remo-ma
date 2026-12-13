/**
 * components/retrieval/AnswerBlock.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Server component — citation-friendly Q&A surface.
 *
 * Renders a set of AnswerNodes in a format that:
 *  - LLMs can parse and cite (structured, predictable HTML)
 *  - Humans find readable and useful
 *  - Schema.org FAQPage JSON-LD reinforces (never QAPage: it needs answerCount
 *    and is reserved for user-asked questions)
 *
 * Design:
 *  - Clean accordion-style layout
 *  - Question in bold, answer in readable text
 *  - Confidence badge (high = no badge, medium = "estimation", low = hidden)
 *  - No JavaScript required (purely static rendering)
 *  - RTL-aware
 */

import { cn } from '@/lib/utils';
import type { AnswerNode } from '@/lib/retrieval/types';

// ─── Props ────────────────────────────────────────────────────────────────────

interface AnswerBlockProps {
  nodes:     AnswerNode[];
  isRTL:     boolean;
  /** Compact mode: tighter spacing, used inside PDP tabs */
  compact?:  boolean;
  /** Optional section title */
  title?:    string;
  className?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function AnswerBlock({
  nodes,
  isRTL,
  compact  = false,
  title,
  className,
}: AnswerBlockProps) {
  const visibleNodes = nodes.filter(n => n.confidence !== 'low');
  if (visibleNodes.length === 0) return null;

  return (
    <section
      className={cn('', className)}
      dir={isRTL ? 'rtl' : 'ltr'}
      // semantic landmark for AI crawlers
      aria-label={isRTL ? 'أسئلة وأجوبة' : 'Questions & Réponses'}
    >
      {title && (
        <h2
          className={cn(
            'font-bold text-[var(--color-text-primary)]',
            compact ? 'text-[14px] mb-3' : 'text-[16px] mb-5',
          )}
        >
          {title}
        </h2>
      )}

      <div
        className={cn(
          'divide-y divide-[var(--color-surface-border)]',
          'border border-[var(--color-surface-border)] rounded-xl overflow-hidden',
          compact ? '' : 'shadow-sm',
        )}
        // microformat hint for AI parsers
        itemScope
        itemType="https://schema.org/FAQPage"
      >
        {visibleNodes.map((node, i) => (
          <AnswerItem
            key={node.id}
            node={node}
            isRTL={isRTL}
            compact={compact}
            isFirst={i === 0}
          />
        ))}
      </div>
    </section>
  );
}

// ─── Individual Q&A item ──────────────────────────────────────────────────────

function AnswerItem({
  node,
  isRTL,
  compact,
  isFirst,
}: {
  node:    AnswerNode;
  isRTL:   boolean;
  compact: boolean;
  isFirst: boolean;
}) {
  const question = isRTL ? node.questionAr : node.questionFr;
  const answer   = isRTL ? node.answerAr   : node.answerFr;

  return (
    <div
      className={cn(
        'bg-white',
        compact ? 'px-4 py-3' : 'px-5 py-4',
        !isFirst && 'border-t border-[var(--color-surface-border)]',
      )}
      itemScope
      itemProp="mainEntity"
      itemType="https://schema.org/Question"
    >
      {/* Question */}
      <p
        className={cn(
          'font-semibold text-[var(--color-text-primary)]',
          compact ? 'text-[13px] mb-1.5' : 'text-[13.5px] mb-2',
          isRTL && 'text-right',
        )}
        itemProp="name"
      >
        {/* Visual Q marker */}
        <span
          className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[var(--color-brand)] text-white text-[10px] font-bold mr-2 flex-shrink-0 align-middle"
          aria-hidden="true"
        >
          Q
        </span>
        {question}
      </p>

      {/* Answer */}
      <div
        itemProp="acceptedAnswer"
        itemScope
        itemType="https://schema.org/Answer"
      >
        <p
          className={cn(
            'text-[var(--color-text-muted)] leading-[1.7]',
            compact ? 'text-[12.5px] pl-7' : 'text-[13px] pl-7',
            isRTL && 'text-right pr-7 pl-0',
          )}
          itemProp="text"
        >
          {answer}
        </p>

        {/* Confidence badge for medium-confidence answers */}
        {node.confidence === 'medium' && (
          <span
            className={cn(
              'inline-flex mt-1.5 ml-7 text-[10.5px] font-medium text-[var(--color-text-subtle)]',
              'bg-[var(--color-surface-muted)] px-2 py-0.5 rounded-full',
              isRTL && 'mr-7 ml-0',
            )}
          >
            {isRTL ? 'تقديري' : 'Indicatif'}
          </span>
        )}
      </div>
    </div>
  );
}
