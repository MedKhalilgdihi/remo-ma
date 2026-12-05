/**
 * components/retrieval/SemanticFAQ.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Server component — retrieval-oriented FAQ surface.
 *
 * Used on:
 *  - Guide pages: renders the guide FAQ with FAQPage JSON-LD
 *  - PDP (FAQ tab): renders product Q&A nodes
 *
 * Unlike AnswerBlock, SemanticFAQ renders in a more editorial, readable format
 * suited for longer content like buying guide FAQs.
 *
 * JSON-LD is rendered inline via a <script> tag — no JsonLd helper required
 * since this is a self-contained content unit with its own schema.
 */

import { cn } from '@/lib/utils';
import type { AnswerNode }        from '@/lib/retrieval/types';
import { buildFAQPageJsonLd }     from '@/lib/retrieval';

// ─── Props ────────────────────────────────────────────────────────────────────

interface SemanticFAQProps {
  nodes:     AnswerNode[];
  isRTL:     boolean;
  /** Whether to inject FAQPage JSON-LD (default: true) */
  withJsonLd?: boolean;
  title?:    string;
  className?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function SemanticFAQ({
  nodes,
  isRTL,
  withJsonLd = true,
  title,
  className,
}: SemanticFAQProps) {
  if (nodes.length === 0) return null;

  const jsonLd = withJsonLd ? buildFAQPageJsonLd(nodes) : null;

  return (
    <section
      className={cn('', className)}
      dir={isRTL ? 'rtl' : 'ltr'}
      aria-label={isRTL ? 'الأسئلة الشائعة' : 'FAQ'}
    >
      {/* Inline JSON-LD for FAQPage — embedded here so it's co-located with the content */}
      {jsonLd && (
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}

      {title && (
        <h2
          className={cn(
            'text-[15px] font-bold text-[var(--color-text-primary)] mb-5',
            isRTL && 'text-right',
          )}
        >
          {title}
        </h2>
      )}

      <div
        className="space-y-0"
        itemScope
        itemType="https://schema.org/FAQPage"
      >
        {nodes.map((node, i) => (
          <FAQItem
            key={node.id}
            node={node}
            isRTL={isRTL}
            index={i}
          />
        ))}
      </div>
    </section>
  );
}

// ─── FAQ item ─────────────────────────────────────────────────────────────────

function FAQItem({
  node,
  isRTL,
  index,
}: {
  node:  AnswerNode;
  isRTL: boolean;
  index: number;
}) {
  const question = isRTL ? node.questionAr : node.questionFr;
  const answer   = isRTL ? node.answerAr   : node.answerFr;

  return (
    <div
      className={cn(
        'border-b border-[var(--color-surface-border)] py-4',
        index === 0 && 'border-t border-[var(--color-surface-border)]',
      )}
      itemScope
      itemProp="mainEntity"
      itemType="https://schema.org/Question"
    >
      {/* Question */}
      <h3
        className={cn(
          'text-[13.5px] font-semibold text-[var(--color-text-primary)] mb-2 leading-[1.4]',
          isRTL && 'text-right',
        )}
        itemProp="name"
      >
        {question}
      </h3>

      {/* Answer */}
      <div
        itemProp="acceptedAnswer"
        itemScope
        itemType="https://schema.org/Answer"
      >
        <p
          className={cn(
            'text-[13px] text-[var(--color-text-muted)] leading-[1.75]',
            isRTL && 'text-right',
          )}
          itemProp="text"
        >
          {answer}
        </p>
      </div>
    </div>
  );
}
