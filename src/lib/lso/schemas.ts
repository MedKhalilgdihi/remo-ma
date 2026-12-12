/**
 * REMO.MA — LSO Schema Engine
 *
 * Generates city-aware JSON-LD structured data:
 * - Delivery Service per city (provider = the single Organization)
 * - ServiceArea with GeoShape
 * - FAQPage with city-specific delivery questions
 *
 * Remo.ma is online-only: no LocalBusiness / street address / geo
 * coordinates are declared (they would describe shops that don't exist).
 * Fees come from lib/geo/facts.ts — the table checkout actually charges.
 */

import type { MoroccoCity } from './cities';
import { formatDeliveryFee, getCityShippingFee } from './cities';
import {
  paymentSentence,
  deliverySentence,
  returnPolicySentence,
  SHIPPING_FEE_MIN,
  SHIPPING_FEE_MAX,
  SHIPPING_ZONES,
} from '@/lib/geo/facts';

const SITE_URL  = 'https://remo.ma';
const SITE_NAME = 'Remo.ma';

// ── Delivery service per city ─────────────────────────────────────────────────
// GEO trust audit (Dec 2026): this used to declare a LocalBusiness in each
// city — with city-centre coordinates, a placeholder phone and an unverified
// 4.8★/1,240 rating. Remo.ma is online-only with no shop in these cities, so
// AI engines were being told about physical stores that don't exist.
// It is now what it really is: a home-delivery Service to that city, provided
// by the single Organization entity. The @id is kept so existing references
// (buildCityWebPageSchema → about) still resolve.

export function buildCityLocalBusinessSchema(city: MoroccoCity, locale: 'fr' | 'ar') {
  const isAr  = locale === 'ar';
  const name  = isAr ? city.nameAr : city.nameFr;
  const url   = `${SITE_URL}/${locale}/livraison/${city.slug}`;

  return {
    '@context':  'https://schema.org',
    '@type':     'Service',
    '@id':       `${SITE_URL}/#localbusiness-${city.slug}`,
    serviceType: isAr ? 'توصيل إلى المنزل' : 'Livraison à domicile',
    name:        isAr ? `توصيل ${SITE_NAME} إلى ${name}` : `Livraison ${SITE_NAME} à ${name}`,
    url,
    description: isAr ? city.descriptionAr : city.descriptionFr,
    provider:    { '@id': `${SITE_URL}/#organization` },

    areaServed: [
      { '@type': 'City', name },
      ...city.nearbyCities.map(c => ({ '@type': 'City', name: c })),
    ],

    // Fee = what checkout charges for this city (lib/geo/facts.ts)
    offers: {
      '@type':       'Offer',
      price:         String(getCityShippingFee(city)),
      priceCurrency: 'MAD',
      description:   paymentSentence(locale),
      areaServed:    { '@type': 'City', name, addressCountry: 'MA' },
    },
  };
}

// ── ServiceArea schema ────────────────────────────────────────────────────────

export function buildServiceAreaSchema(city: MoroccoCity, locale: 'fr' | 'ar') {
  const isAr = locale === 'ar';
  return {
    '@context': 'https://schema.org',
    '@type':    'Service',
    '@id':      `${SITE_URL}/#delivery-service-${city.slug}`,
    serviceType: isAr ? 'خدمة التوصيل' : 'Service de livraison',
    name:        isAr
      ? `توصيل ريمو.ما — ${city.nameAr}`
      : `Livraison Remo.ma — ${city.nameFr}`,
    provider: { '@id': `${SITE_URL}/#organization` },
    areaServed: {
      '@type':   'GeoShape',
      name:      isAr ? city.regionAr : city.region,
      addressCountry: 'MA',
    },
    // No opening hours: the owner's pages give two different ones (Mon–Fri
    // and 7/7), so none is published until confirmed.
    offers: {
      '@type':       'Offer',
      price:         String(getCityShippingFee(city)),
      priceCurrency: 'MAD',
      description:   deliverySentence(locale),
    },
  };
}

// ── City FAQ (visible on the page AND in the FAQPage JSON-LD) ──────────────────
// One builder for both, so the markup always matches the visible answers.
// Removed Dec 2026 (no source): per-city hours, express, free delivery
// thresholds (checkout never gives free delivery), SMS tracking links.

export interface CityFaq {
  question: string;
  answer:   string;
}

export function buildCityFaqs(city: MoroccoCity, locale: 'fr' | 'ar'): CityFaq[] {
  const fee = formatDeliveryFee(city, locale);

  if (locale === 'ar') {
    return [
      {
        question: `ما هي مدة التوصيل إلى ${city.nameAr}؟`,
        answer:   deliverySentence('ar'),
      },
      {
        question: `كم يكلف التوصيل إلى ${city.nameAr}؟`,
        answer:   `التوصيل إلى ${city.nameAr} يكلف ${fee}.`,
      },
      {
        question: `هل يمكنني الدفع عند الاستلام في ${city.nameAr}؟`,
        answer:   city.delivery.codAvailable
          ? `نعم، الدفع نقداً عند الاستلام متاح في ${city.nameAr}.`
          : paymentSentence('ar'),
      },
      {
        question: `هل يوصل Remo.ma إلى المدن المجاورة لـ${city.nameAr}؟`,
        answer:   `نعم، يوصل Remo.ma إلى كل المغرب، ومنها ${city.nearbyCities.join('، ')}. تختلف رسوم التوصيل حسب المدينة.`,
      },
      {
        question: 'هل يمكنني إرجاع المنتج؟',
        answer:   returnPolicySentence('ar'),
      },
    ];
  }

  return [
    {
      question: `Quel est le délai de livraison à ${city.nameFr} ?`,
      answer:   deliverySentence('fr'),
    },
    {
      question: `Combien coûte la livraison à ${city.nameFr} ?`,
      answer:   `La livraison à ${city.nameFr} coûte ${fee}.`,
    },
    {
      question: `Puis-je payer à la livraison à ${city.nameFr} ?`,
      answer:   city.delivery.codAvailable
        ? `Oui, le paiement en espèces à la livraison est disponible à ${city.nameFr}.`
        : paymentSentence('fr'),
    },
    {
      question: `Livrez-vous les villes proches de ${city.nameFr} ?`,
      answer:   `Oui, Remo.ma livre partout au Maroc, dont ${city.nearbyCities.join(', ')}. Les frais dépendent de la ville de livraison.`,
    },
    {
      question: 'Puis-je retourner un produit ?',
      answer:   returnPolicySentence('fr'),
    },
  ];
}

export function buildCityFAQSchema(city: MoroccoCity, locale: 'fr' | 'ar') {
  const isAr = locale === 'ar';
  const name = isAr ? city.nameAr : city.nameFr;
  return {
    '@context': 'https://schema.org',
    '@type':    'FAQPage',
    name:       isAr
      ? `أسئلة شائعة — التوصيل إلى ${name}`
      : `FAQ — Livraison à ${name}`,
    mainEntity: buildCityFaqs(city, locale).map(({ question, answer }) => ({
      '@type': 'Question',
      name:    question,
      acceptedAnswer: {
        '@type': 'Answer',
        text:    answer,
      },
    })),
  };
}

// ── BreadcrumbList for city pages ─────────────────────────────────────────────

export function buildCityBreadcrumbSchema(city: MoroccoCity, locale: 'fr' | 'ar') {
  const isAr = locale === 'ar';
  return {
    '@context': 'https://schema.org',
    '@type':    'BreadcrumbList',
    itemListElement: [
      {
        '@type':  'ListItem',
        position: 1,
        name:     isAr ? 'الرئيسية' : 'Accueil',
        item:     `${SITE_URL}/${locale}`,
      },
      {
        '@type':  'ListItem',
        position: 2,
        name:     isAr ? 'التوصيل في المغرب' : 'Livraison au Maroc',
        item:     `${SITE_URL}/${locale}/livraison`,
      },
      {
        '@type':  'ListItem',
        position: 3,
        name:     isAr
          ? `التوصيل إلى ${city.nameAr}`
          : `Livraison ${city.nameFr}`,
        item: `${SITE_URL}/${locale}/livraison/${city.slug}`,
      },
    ],
  };
}

// ── WebPage schema for city landing page ──────────────────────────────────────

export function buildCityWebPageSchema(city: MoroccoCity, locale: 'fr' | 'ar') {
  const isAr = locale === 'ar';
  const name  = isAr ? city.nameAr : city.nameFr;
  const url   = `${SITE_URL}/${locale}/livraison/${city.slug}`;

  return {
    '@context': 'https://schema.org',
    '@type':    'WebPage',
    '@id':      `${url}#webpage`,
    url,
    name:       isAr
      ? `توصيل ريمو.ما إلى ${name} | أسعار وأوقات التوصيل`
      : `Livraison Remo.ma à ${name} | Délais et tarifs`,
    description: isAr ? city.descriptionAr : city.descriptionFr,
    inLanguage:  isAr ? 'ar' : 'fr',
    isPartOf:    { '@id': `${SITE_URL}/#website` },
    about:       { '@id': `${SITE_URL}/#localbusiness-${city.slug}` },
    breadcrumb:  { '@id': `${url}#breadcrumb` },
    dateModified: new Date().toISOString().split('T')[0],
    speakable: {
      '@type':      'SpeakableSpecification',
      cssSelector:  ['h1', 'h2', '[data-speakable]'],
    },
  };
}

// ── Morocco-wide coverage schema ──────────────────────────────────────────────

export function buildMoroccoCoverageSchema(locale: 'fr' | 'ar') {
  const isAr = locale === 'ar';
  return {
    '@context': 'https://schema.org',
    '@type':    'Service',
    '@id':      `${SITE_URL}/#national-delivery`,
    serviceType: isAr ? 'توصيل وطني' : 'Livraison nationale',
    name:        isAr ? 'توصيل ريمو.ما في جميع أنحاء المغرب' : 'Livraison Remo.ma dans tout le Maroc',
    provider:    { '@id': `${SITE_URL}/#organization` },
    areaServed: {
      '@type':          'Country',
      name:             isAr ? 'المغرب' : 'Maroc',
      identifier:       'MA',
    },
    description: isAr
      ? `نوصل إلى كل المغرب، ومنها الدار البيضاء والرباط ومراكش وطنجة وأكادير وفاس. ${deliverySentence('ar')}`
      : `Nous livrons partout au Maroc, dont Casablanca, Rabat, Marrakech, Tanger, Agadir et Fès. ${deliverySentence('fr')}`,
    // Fee range = checkout zones (lib/geo/facts.ts)
    offers: {
      '@type':       'AggregateOffer',
      lowPrice:      String(SHIPPING_FEE_MIN),
      highPrice:     String(SHIPPING_FEE_MAX),
      priceCurrency: 'MAD',
      offerCount:    String(SHIPPING_ZONES.length),
    },
  };
}
