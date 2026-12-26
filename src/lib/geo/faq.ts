/**
 * lib/geo/faq.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Store-level FAQ — ONE source for both:
 *   - the visible homepage accordion (components/home/FAQSection.tsx)
 *   - the FAQPage JSON-LD (lib/seo/schemas.ts → getHomepageFAQ)
 *
 * Google and AI engines check that FAQ markup matches the visible text;
 * two diverging copies (as before: 7 vs 14-day returns) erode trust.
 * All numbers come from lib/geo/facts.ts, which follows the owner's own
 * pages. Removed (Dec 2026, no source): "100 % authentiques", SMS tracking
 * link, "4 à 48 h à Casablanca et Rabat".
 */

import { secondItemFact } from '@/lib/offers/second-item';
import { storeDefinition } from '@/lib/brand/store-scope';
import {
  STORE_IDENTITY,
  deliverySentence,
  shippingFeeSentence,
  shippingZoneLines,
  paymentSentence,
  returnPolicySentence,
  getPublicWhatsAppNumber,
} from './facts';

export interface StoreFAQEntry {
  question: string;
  answer:   string;
}

export function getStoreFAQ(locale: string): StoreFAQEntry[] {
  const whatsapp = getPublicWhatsAppNumber();
  const offer    = secondItemFact(locale === 'ar' ? 'ar' : 'fr');

  if (locale === 'ar') {
    const contact = whatsapp
      ? `راسلنا على واتساب (+${whatsapp}) أو على ${STORE_IDENTITY.email}`
      : `راسلنا على ${STORE_IDENTITY.email}`;
    return [
      {
        question: 'ماذا يبيع ريمو.ما؟',
        answer:   storeDefinition('ar'),
      },
      {
        question: 'هل يمكنني الدفع عند الاستلام؟',
        answer:   'نعم، الدفع نقداً عند الاستلام متاح في جميع أنحاء المغرب. تدفع عند وصول الطرد، ولا حاجة لبطاقة بنكية.',
      },
      {
        question: 'ما هي مدة التوصيل في المغرب؟',
        answer:   deliverySentence('ar'),
      },
      {
        question: 'كم تبلغ رسوم التوصيل؟',
        answer:   `${shippingFeeSentence('ar')} التفاصيل: ${shippingZoneLines('ar').join('؛ ')}.`,
      },
      ...(offer ? [{ question: 'هل يوجد تخفيض عند شراء أكثر من منتج؟', answer: `نعم، ${offer}` }] : []),
      {
        question: 'هل يمكنني إرجاع المنتج؟',
        answer:   returnPolicySentence('ar'),
      },
      {
        question: 'كيف أتابع طلبي؟',
        answer:   `${contact} مع رقم طلبك.`,
      },
      {
        question: 'ما هي طرق الدفع المقبولة؟',
        answer:   paymentSentence('ar'),
      },
    ];
  }

  const contact = whatsapp
    ? `Écrivez-nous sur WhatsApp (+${whatsapp}) ou à ${STORE_IDENTITY.email}`
    : `Écrivez-nous à ${STORE_IDENTITY.email}`;
  return [
    {
      question: 'Que vend Remo.ma ?',
      answer:   storeDefinition('fr'),
    },
    {
      question: 'Puis-je payer à la livraison ?',
      answer:   'Oui, le paiement à la livraison en espèces est disponible partout au Maroc. Vous payez à la réception de votre colis, aucune carte n\'est requise.',
    },
    {
      question: 'Quel est le délai de livraison au Maroc ?',
      answer:   deliverySentence('fr'),
    },
    {
      question: 'Combien coûte la livraison ?',
      answer:   `${shippingFeeSentence('fr')} Détail : ${shippingZoneLines('fr').join(' ; ')}.`,
    },
    ...(offer ? [{ question: 'Y a-t-il une remise si j\'achète plusieurs articles ?', answer: `Oui : ${offer}` }] : []),
    {
      question: 'Puis-je retourner un produit ?',
      answer:   returnPolicySentence('fr'),
    },
    {
      question: 'Comment suivre ma commande ?',
      answer:   `${contact} en indiquant votre numéro de commande.`,
    },
    {
      question: 'Quels moyens de paiement acceptez-vous ?',
      answer:   paymentSentence('fr'),
    },
  ];
}
