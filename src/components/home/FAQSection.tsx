/**
 * FAQSection — Visible FAQ accordion for AEO + user trust.
 *
 * Why visible FAQ matters for AEO:
 * - AI engines (Perplexity, Google AI Overview, ChatGPT) confirm JSON-LD
 *   FAQPage schemas by checking that the content exists in the actual DOM.
 * - Visible Q&A also improves trust and reduces pre-purchase hesitation.
 *
 * Content comes from lib/geo/faq.ts — the SAME source as the FAQPage JSON-LD
 * emitted by HomepageSchemas, so visible text and markup can never diverge.
 * (No microdata here: one FAQPage entity per page, declared in JSON-LD.)
 *
 * Collapsed answers stay in the server HTML (max-h-0, not unmounted), so
 * non-JS AI crawlers still read every answer.
 *
 * 'use client' — needed for accordion open/close state.
 */
'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { SectionShell } from '@/components/ui/commerce';
import { getStoreFAQ, type StoreFAQEntry } from '@/lib/geo/faq';
import { getPublicWhatsAppNumber } from '@/lib/geo/facts';

interface FAQSectionProps {
  locale?:    string;
  className?: string;
  /** Anchor id (the footer links to /#faq) */
  id?:        string;
}

function FAQItem({
  entry,
  index,
  isOpen,
  onToggle,
}: {
  entry:    StoreFAQEntry;
  index:    number;
  isOpen:   boolean;
  onToggle: () => void;
}) {
  return (
    <div className="border-b border-[var(--color-surface-border)] last:border-0">
      <button
        onClick={onToggle}
        className={cn(
          'w-full flex items-center justify-between gap-4 py-5',
          'text-start transition-colors duration-150 hover:text-[var(--color-primary)]',
        )}
        aria-expanded={isOpen}
        aria-controls={`faq-answer-${index}`}
      >
        <span className="font-semibold text-[15px] text-[var(--color-text-heading)] leading-[1.4]">
          {entry.question}
        </span>
        {/* Plus / minus icon */}
        <span
          className={cn(
            'flex-shrink-0 w-6 h-6 rounded-full border border-[var(--color-surface-border)]',
            'flex items-center justify-center transition-all duration-200',
            isOpen && 'bg-[var(--color-primary)] border-[var(--color-primary)]',
          )}
          aria-hidden="true"
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <path
              d="M5 1v8M1 5h8"
              stroke={isOpen ? '#fff' : 'var(--color-text-primary)'}
              strokeWidth="1.5"
              strokeLinecap="round"
              className={cn('transition-transform duration-200', isOpen && 'origin-center rotate-45')}
              style={{ transformOrigin: '5px 5px', transform: isOpen ? 'rotate(45deg)' : undefined }}
            />
          </svg>
        </span>
      </button>

      {/* Answer — always in the DOM (crawler-readable), visually collapsed */}
      <div
        id={`faq-answer-${index}`}
        role="region"
        className={cn(
          'overflow-hidden transition-all duration-300',
          isOpen ? 'max-h-96 pb-5' : 'max-h-0',
        )}
      >
        <p className="text-[14.5px] text-[var(--color-text-secondary)] leading-[1.75]">
          {entry.answer}
        </p>
      </div>
    </div>
  );
}

export default function FAQSection({ locale = 'fr', className, id }: FAQSectionProps) {
  const isRTL  = locale === 'ar';
  const items  = getStoreFAQ(locale);
  const [open, setOpen] = useState<number | null>(null);
  // Only a real number (NEXT_PUBLIC_WHATSAPP_NUMBER) — never the placeholder
  const whatsapp = getPublicWhatsAppNumber();

  const toggle = (i: number) => setOpen(open === i ? null : i);

  return (
    <SectionShell
      id={id}
      tier="base"
      bg="white"
      dir={isRTL ? 'rtl' : 'ltr'}
      label={isRTL ? 'الأسئلة الشائعة' : 'Questions fréquentes'}
      className={cn('scroll-mt-24', className)}
    >
      <div className="max-w-[780px] mx-auto">

        {/* Header */}
        <div className={cn('mb-10', isRTL ? 'text-right' : 'text-left')}>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-text-subtle)] mb-3">
            {isRTL ? 'مساعدة' : 'Aide'}
          </p>
          <h2
            className="text-[length:var(--text-section-lg)] font-black text-[var(--color-text-heading)] tracking-[-0.03em] leading-[1.1]"
          >
            {isRTL ? 'الأسئلة الشائعة' : 'Questions fréquentes'}
          </h2>
          <p className="text-[14px] text-[var(--color-text-muted)] mt-2">
            {isRTL
              ? 'كل ما تحتاج معرفته قبل الطلب'
              : 'Tout ce que vous devez savoir avant de commander'}
          </p>
        </div>

        {/* Accordion */}
        <div className="divide-y divide-[var(--color-surface-border)]">
          {items.map((entry, i) => (
            <FAQItem
              key={i}
              entry={entry}
              index={i}
              isOpen={open === i}
              onToggle={() => toggle(i)}
            />
          ))}
        </div>

        {/* Contact CTA — only when a real WhatsApp number is configured */}
        {whatsapp && (
        <div className={cn(
          'mt-10 pt-8 border-t border-[var(--color-surface-border)]',
          'flex flex-col sm:flex-row items-start sm:items-center gap-3',
        )}>
          <p className="text-[13.5px] text-[var(--color-text-muted)] flex-1">
            {isRTL
              ? 'لم تجد إجابتك؟ راسلنا عبر واتساب.'
              : 'Vous n\'avez pas trouvé votre réponse ? Écrivez-nous sur WhatsApp.'}
          </p>
          <a
            href={`https://wa.me/${whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-[13px] font-semibold text-[var(--color-whatsapp)] border border-[var(--color-whatsapp)]/30 rounded-full px-4 py-2 hover:bg-[var(--color-whatsapp)]/8 transition-colors duration-200 flex-shrink-0"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#25D366">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            WhatsApp
          </a>
        </div>
        )}

      </div>
    </SectionShell>
  );
}
