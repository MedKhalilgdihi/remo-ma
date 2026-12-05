/**
 * lib/geo/faq.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Store-level FAQ — ONE source for both:
 *   - the visible homepage accordion (components/home/FAQSection.tsx)
 *   - the FAQPage JSON-LD (lib/seo/schemas.ts → getHomepageFAQ)
 *
 * Google and AI engines check that FAQ markup matches the visible text;
 * two diverging copies (as before: 7 vs 14-day returns) erode trust.
 * All numbers come from lib/geo/facts.ts.
 */

import {
  RETURN_WINDOW_DAYS,
  daysFr,
  withinDaysAr,
  deliverySentence,
  shippingFeeSentence,
  shippingZoneLines,
  paymentSentence,
  cityDeliveryHours,
} from './facts';

export interface StoreFAQEntry {
  question: string;
  answer:   string;
}

export function getStoreFAQ(locale: string): StoreFAQEntry[] {
  const casa = cityDeliveryHours('casablanca');

  if (locale === 'ar') {
    const fast = casa
      ? ` في الدار البيضاء والرباط: عادةً من ${casa.min} إلى ${casa.max} ساعة.`
      : '';
    return [
      {
        question: 'هل يمكنني الدفع عند الاستلام؟',
        answer:   'نعم، الدفع نقداً عند الاستلام متاح في جميع أنحاء المغرب. تدفع عند وصول الطرد — لا حاجة لبطاقة بنكية.',
      },
      {
        question: 'ما هي مدة التوصيل في المغرب؟',
        answer:   `${deliverySentence('ar')}${fast}`,
      },
      {
        question: 'كم تبلغ رسوم التوصيل؟',
        answer:   `${shippingFeeSentence('ar')} التفاصيل: ${shippingZoneLines('ar').join('؛ ')}.`,
      },
      {
        question: 'هل المنتجات أصلية ومضمونة؟',
        answer:   `نعم، جميع منتجاتنا أصلية 100٪. يمكنك إرجاع المنتج مجاناً ${withinDaysAr(RETURN_WINDOW_DAYS)} إذا لم يطابق الوصف أو لم يناسب جهازك.`,
      },
      {
        question: 'كيف يمكنني تتبع طلبي؟',
        answer:   'فور شحن طلبك، ستتلقى رسالة نصية مع رابط تتبع. يمكنك أيضاً متابعة طلبك من صفحة «تتبع الطلب» على Remo.ma.',
      },
      {
        question: 'ما هي طرق الدفع المقبولة؟',
        answer:   paymentSentence('ar'),
      },
    ];
  }

  const fast = casa
    ? ` À Casablanca et Rabat, comptez généralement ${casa.min} à ${casa.max} h.`
    : '';
  return [
    {
      question: 'Puis-je payer à la livraison ?',
      answer:   'Oui, le paiement à la livraison en espèces est disponible partout au Maroc. Vous payez à la réception de votre colis — aucune carte requise.',
    },
    {
      question: 'Quel est le délai de livraison au Maroc ?',
      answer:   `${deliverySentence('fr')}${fast}`,
    },
    {
      question: 'Combien coûte la livraison ?',
      answer:   `${shippingFeeSentence('fr')} Détail : ${shippingZoneLines('fr').join(' ; ')}.`,
    },
    {
      question: 'Les produits sont-ils garantis et authentiques ?',
      answer:   `Oui, tous nos produits sont 100 % authentiques. Vous disposez d'un retour gratuit sous ${daysFr(RETURN_WINDOW_DAYS)} si le produit ne correspond pas à la description ou ne convient pas à votre appareil.`,
    },
    {
      question: 'Comment suivre ma commande ?',
      answer:   'Dès l\'expédition, vous recevez un SMS avec un lien de suivi. Vous pouvez aussi suivre votre commande depuis la page « Suivi de commande » de Remo.ma.',
    },
    {
      question: 'Quels moyens de paiement acceptez-vous ?',
      answer:   paymentSentence('fr'),
    },
  ];
}
