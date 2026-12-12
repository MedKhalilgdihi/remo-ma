/**
 * lib/seo/compatibility-schema.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * JSON-LD for the device pages (/compatibilite/[deviceSlug]).
 *
 *  1. ItemList — the cases and pouches really sold for this device
 *  2. FAQPage  — the SAME questions and answers the page shows
 *  3. WebPage  — breadcrumb + speakable pointers
 *
 * Rewritten Dec 2026: the ItemList used to point at six category URLs, five
 * of which did not exist (verres-trempes, chargeurs, ecouteurs…), and the
 * FAQ markup claimed "certified accessories", chargers and earphones the
 * store does not sell, with answers that differed from the visible FAQ.
 * Google requires FAQ markup to match the page; both now come from
 * buildCompatibilityFaqs().
 */

import { SITE_URL, SITE_NAME_FR, buildBreadcrumbSchema } from './schemas';
import type { DeviceEntity } from '@/lib/knowledge/EntityGraph';
import {
  deliverySentence,
  shippingFeeSentence,
  paymentSentence,
  returnsSentence,
} from '@/lib/geo/facts';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface CompatibilityFaq {
  q: string;
  a: string;
}

export interface CompatibilityPageData {
  device:   DeviceEntity;
  locale:   string;
  /** Products sold for this device: name + absolute URL */
  products: Array<{ name: string; url: string }>;
  faqs:     CompatibilityFaq[];
}

// ── FAQ — one source for the page and the markup ──────────────────────────────

/**
 * Three answers built only from verifiable data: the products found for the
 * device and the store facts (lib/geo/facts.ts).
 */
export function buildCompatibilityFaqs(
  device: DeviceEntity,
  locale: string,
  productNames: string[],
): CompatibilityFaq[] {
  const isAr     = locale === 'ar';
  const name     = isAr ? device.nameAr : device.nameFr;
  const count    = productNames.length;
  const examples = productNames.slice(0, 3);

  if (isAr) {
    return [
      {
        q: `ما هي الأغطية المتوفرة لهاتف ${name}؟`,
        a: count > 0
          ? `عدد الأغطية والحافظات المتوفرة حالياً لهاتف ${name} في ريمو.ما: ${count}، مثل: ${examples.join('؛ ')}. الموديل المتوافق مذكور في صفحة كل منتج.`
          : `لا يتوفر حالياً أي غطاء لهاتف ${name} في ريمو.ما.`,
      },
      {
        q: `هل يناسب غطاءٌ مخصص لموديل آخر هاتف ${name}؟`,
        a: `لا، إلا إذا ذكرت صفحة المنتج ذلك. يختلف الحجم ومكان الأزرار والكاميرا من موديل لآخر، لذا اختر غطاءً مخصصاً لهاتف ${name}.`,
      },
      {
        q: 'ما هي مدة ورسوم التوصيل؟',
        a: `${deliverySentence('ar')} ${shippingFeeSentence('ar')} ${paymentSentence('ar')} ${returnsSentence('ar')}`,
      },
    ];
  }

  return [
    {
      q: `Quelles coques sont disponibles pour le ${name} ?`,
      a: count > 0
        ? `Remo.ma propose actuellement ${count === 1 ? '1 coque ou étui' : `${count} coques et étuis`} pour le ${name}, par exemple : ${examples.join(' ; ')}. Le modèle compatible est indiqué sur chaque fiche produit.`
        : `Aucune coque pour le ${name} n'est disponible sur Remo.ma pour le moment.`,
    },
    {
      q: `Une coque prévue pour un autre modèle va-t-elle sur le ${name} ?`,
      a: `Non, sauf si la fiche produit le précise. La taille, les boutons et le bloc photo changent d'un modèle à l'autre : choisissez une coque indiquée pour le ${name}.`,
    },
    {
      q: 'Quels sont les délais et les frais de livraison ?',
      a: `${deliverySentence('fr')} ${shippingFeeSentence('fr')} ${paymentSentence('fr')} ${returnsSentence('fr')}`,
    },
  ];
}

// ── ItemList schema — the products on the page ────────────────────────────────

export function buildCompatibilityItemListSchema(data: CompatibilityPageData) {
  const { device, locale, products } = data;
  const isAr    = locale === 'ar';
  const name    = isAr ? device.nameAr : device.nameFr;
  const pageUrl = `${SITE_URL}/${locale}/compatibilite/${device.id}`;

  return {
    '@context':     'https://schema.org',
    '@type':        'ItemList',
    '@id':          `${pageUrl}#itemlist`,
    name:           isAr ? `أغطية وحافظات ${name}` : `Coques et étuis pour ${name}`,
    url:            pageUrl,
    numberOfItems:  products.length,
    itemListElement: products.map((p, idx) => ({
      '@type':  'ListItem',
      position: idx + 1,
      name:     p.name,
      url:      p.url,
    })),
  };
}

// ── FAQPage schema ────────────────────────────────────────────────────────────

export function buildCompatibilityFAQSchema(data: CompatibilityPageData) {
  const { device, locale, faqs } = data;
  return {
    '@context':  'https://schema.org',
    '@type':     'FAQPage',
    '@id':       `${SITE_URL}/${locale}/compatibilite/${device.id}#faq`,
    mainEntity:  faqs.map(({ q, a }) => ({
      '@type':          'Question',
      name:             q,
      acceptedAnswer: {
        '@type': 'Answer',
        text:    a,
      },
    })),
  };
}

// ── WebPage with speakable markup ─────────────────────────────────────────────

export function buildCompatibilityWebPageSchema(data: CompatibilityPageData) {
  const { device, locale } = data;
  const isAr    = locale === 'ar';
  const name    = isAr ? device.nameAr : device.nameFr;
  const pageUrl = `${SITE_URL}/${locale}/compatibilite/${device.id}`;

  return {
    '@context': 'https://schema.org',
    '@type':    'WebPage',
    '@id':      pageUrl,
    name: isAr
      ? `أغطية وحافظات ${name} — ريمو.ما`
      : `Coques et étuis ${name} — ${SITE_NAME_FR}`,
    url:         pageUrl,
    inLanguage:  isAr ? 'ar' : 'fr',
    isPartOf:    { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL },
    breadcrumb:  buildBreadcrumbSchema([
      { name: isAr ? 'الرئيسية' : 'Accueil',        url: `${SITE_URL}/${locale}` },
      { name: isAr ? 'دليل التوافق' : 'Compatibilité', url: `${SITE_URL}/${locale}/compatibilite` },
      { name },
    ]),
    speakable: {
      '@type':    'SpeakableSpecification',
      cssSelector: ['[data-speakable="intro"]', '[data-speakable="faq"]'],
    },
  };
}

// ── Combined bundle ───────────────────────────────────────────────────────────

export function buildCompatibilityPageSchemas(data: CompatibilityPageData) {
  return [
    ...(data.products.length ? [buildCompatibilityItemListSchema(data)] : []),
    buildCompatibilityFAQSchema(data),
    buildCompatibilityWebPageSchema(data),
  ];
}
