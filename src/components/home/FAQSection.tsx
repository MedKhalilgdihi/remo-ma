/**
 * FAQSection — Visible FAQ accordion for AEO + user trust.
 *
 * Why visible FAQ matters for AEO:
 * - AI engines (Perplexity, Google AI Overview, ChatGPT) confirm JSON-LD
 *   FAQPage schemas by checking that the content exists in the actual DOM.
 * - Visible Q&A also improves trust and reduces pre-purchase hesitation.
 *
 * 'use client' — needed for accordion open/close state.
 */
'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

interface FAQEntry {
  question: string;
  answer:   string;
}

interface FAQSectionProps {
  locale?:    string;
  className?: string;
}

const FAQ_FR: FAQEntry[] = [
  {
    question: 'Puis-je payer à la livraison ?',
    answer:   'Oui, le paiement à la livraison (cash on delivery) est disponible partout au Maroc. Vous payez en espèces à la réception de votre colis — aucune carte requise.',
  },
  {
    question: 'Quel est le délai de livraison au Maroc ?',
    answer:   'La livraison prend généralement 24 à 72 heures selon votre ville. Casablanca, Rabat et Tanger bénéficient souvent d\'une livraison express en 24h.',
  },
  {
    question: 'Les produits sont-ils garantis et authentiques ?',
    answer:   'Oui, tous nos produits sont 100% authentiques. Nous offrons une garantie qualité et une politique de retour sous 7 jours si le produit ne correspond pas à la description.',
  },
  {
    question: 'Comment suivre ma commande ?',
    answer:   'Dès l\'expédition, vous recevez un SMS avec un lien de suivi. Vous pouvez aussi contacter notre service client via WhatsApp pour un suivi en temps réel.',
  },
  {
    question: 'Quels moyens de paiement acceptez-vous ?',
    answer:   'Nous acceptons le paiement à la livraison, les cartes Visa et Mastercard (locales et internationales), ainsi que le paiement par virement bancaire.',
  },
];

const FAQ_AR: FAQEntry[] = [
  {
    question: 'هل يمكنني الدفع عند الاستلام؟',
    answer:   'نعم، خدمة الدفع عند الاستلام متاحة في جميع أنحاء المغرب. تدفع نقداً عند وصول الطرد — لا حاجة لبطاقة بنكية.',
  },
  {
    question: 'ما هي مدة التوصيل في المغرب؟',
    answer:   'يستغرق التوصيل عادةً من 24 إلى 72 ساعة حسب مدينتك. الدار البيضاء والرباط وطنجة غالباً ما تستفيد من التوصيل السريع في 24 ساعة.',
  },
  {
    question: 'هل المنتجات أصلية ومضمونة؟',
    answer:   'نعم، جميع منتجاتنا أصلية 100٪. نقدم ضمان الجودة وسياسة إرجاع واضحة خلال 7 أيام إذا لم يطابق المنتج الوصف.',
  },
  {
    question: 'كيف يمكنني تتبع طلبي؟',
    answer:   'فور شحن طلبك، ستتلقى رسالة نصية مع رابط تتبع. يمكنك أيضاً التواصل مع خدمة العملاء عبر واتساب لمتابعة فورية.',
  },
  {
    question: 'ما هي طرق الدفع المقبولة؟',
    answer:   'نقبل الدفع عند الاستلام، بطاقات Visa وMastercard المحلية والدولية، والتحويل البنكي.',
  },
];

function FAQItem({
  entry,
  index,
  isOpen,
  onToggle,
  isRTL,
}: {
  entry:    FAQEntry;
  index:    number;
  isOpen:   boolean;
  onToggle: () => void;
  isRTL:    boolean;
}) {
  return (
    <div
      className="border-b border-black/8 last:border-0"
      itemScope
      itemProp="mainEntity"
      itemType="https://schema.org/Question"
    >
      <button
        onClick={onToggle}
        className={cn(
          'w-full flex items-center justify-between gap-4 py-5',
          'text-left transition-colors duration-150 hover:text-[var(--color-primary)]',
          isRTL && 'text-right flex-row-reverse',
        )}
        aria-expanded={isOpen}
        aria-controls={`faq-answer-${index}`}
      >
        <span
          className="font-semibold text-[15px] text-[#0d0f1a] leading-[1.4]"
          itemProp="name"
        >
          {entry.question}
        </span>
        {/* Plus / minus icon */}
        <span
          className={cn(
            'flex-shrink-0 w-6 h-6 rounded-full border border-black/15',
            'flex items-center justify-center transition-all duration-200',
            isOpen && 'bg-[var(--color-primary)] border-[var(--color-primary)]',
          )}
          aria-hidden="true"
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <path
              d="M5 1v8M1 5h8"
              stroke={isOpen ? '#fff' : '#0d0f1a'}
              strokeWidth="1.5"
              strokeLinecap="round"
              className={cn('transition-transform duration-200', isOpen && 'origin-center rotate-45')}
              style={{ transformOrigin: '5px 5px', transform: isOpen ? 'rotate(45deg)' : undefined }}
            />
          </svg>
        </span>
      </button>

      {/* Answer */}
      <div
        id={`faq-answer-${index}`}
        role="region"
        className={cn(
          'overflow-hidden transition-all duration-300',
          isOpen ? 'max-h-96 pb-5' : 'max-h-0',
        )}
        itemScope
        itemProp="acceptedAnswer"
        itemType="https://schema.org/Answer"
      >
        <p
          className="text-[14.5px] text-black/55 leading-[1.75]"
          itemProp="text"
        >
          {entry.answer}
        </p>
      </div>
    </div>
  );
}

export default function FAQSection({ locale = 'fr', className }: FAQSectionProps) {
  const isRTL  = locale === 'ar';
  const items  = isRTL ? FAQ_AR : FAQ_FR;
  const [open, setOpen] = useState<number | null>(null);

  const toggle = (i: number) => setOpen(open === i ? null : i);

  return (
    <section
      dir={isRTL ? 'rtl' : 'ltr'}
      className={cn('section-remo bg-white', className)}
      aria-label={isRTL ? 'الأسئلة الشائعة' : 'Questions fréquentes'}
      itemScope
      itemType="https://schema.org/FAQPage"
    >
      <div className="container-remo max-w-[780px] mx-auto">

        {/* Header */}
        <div className={cn('mb-10', isRTL ? 'text-right' : 'text-left')}>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-black/35 mb-3">
            {isRTL ? 'مساعدة' : 'Aide'}
          </p>
          <h2
            className="font-black text-[#0d0f1a] tracking-[-0.03em] leading-[1.1]"
            style={{ fontSize: 'clamp(1.4rem, 3vw, 2rem)' }}
          >
            {isRTL ? 'الأسئلة الشائعة' : 'Questions fréquentes'}
          </h2>
          <p className="text-[14px] text-black/45 mt-2">
            {isRTL
              ? 'كل ما تحتاج معرفته قبل الطلب'
              : 'Tout ce que vous devez savoir avant de commander'}
          </p>
        </div>

        {/* Accordion */}
        <div className="divide-y divide-black/8">
          {items.map((entry, i) => (
            <FAQItem
              key={i}
              entry={entry}
              index={i}
              isOpen={open === i}
              onToggle={() => toggle(i)}
              isRTL={isRTL}
            />
          ))}
        </div>

        {/* Contact CTA */}
        <div className={cn(
          'mt-10 pt-8 border-t border-black/8',
          'flex flex-col sm:flex-row items-start sm:items-center gap-3',
          isRTL && 'sm:flex-row-reverse text-right',
        )}>
          <p className="text-[13.5px] text-black/45 flex-1">
            {isRTL
              ? 'لم تجد إجابتك؟ فريقنا جاهز للمساعدة عبر واتساب.'
              : 'Vous n\'avez pas trouvé votre réponse ? Notre équipe est disponible sur WhatsApp.'}
          </p>
          <a
            href="https://wa.me/212600000000"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#25D366] border border-[#25D366]/30 rounded-full px-4 py-2 hover:bg-[#25D366]/8 transition-colors duration-200 flex-shrink-0"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#25D366">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            WhatsApp
          </a>
        </div>

      </div>
    </section>
  );
}
