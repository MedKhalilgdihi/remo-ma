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
import { formatDeliveryTime, formatDeliveryFee, getCityShippingFee } from './cities';
import { paymentSentence } from '@/lib/geo/facts';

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
    hoursAvailable: {
      '@type':   'OpeningHoursSpecification',
      dayOfWeek: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],
      opens:     '09:00',
      closes:    '20:00',
    },
    offers: {
      '@type':       'Offer',
      price:         String(getCityShippingFee(city)),
      priceCurrency: 'MAD',
      description:   isAr ? city.delivery.noteAr : city.delivery.noteFr,
    },
  };
}

// ── City FAQ Schema ───────────────────────────────────────────────────────────

export function buildCityFAQSchema(city: MoroccoCity, locale: 'fr' | 'ar') {
  const isAr   = locale === 'ar';
  const name   = isAr ? city.nameAr : city.nameFr;
  const _time  = formatDeliveryTime(city, locale); void _time;
  const fee    = formatDeliveryFee(city, locale);
  const free   = city.delivery.freeThreshold;

  const faqsFr = [
    {
      question: `Quel est le délai de livraison à ${city.nameFr} ?`,
      answer:   `La livraison à ${city.nameFr} prend entre ${city.delivery.standardMin}h et ${city.delivery.standardMax}h. ${city.delivery.noteFr ?? ''}`,
    },
    {
      question: `Quel est le tarif de livraison à ${city.nameFr} ?`,
      answer:   `La livraison à ${city.nameFr} coûte ${fee}. Elle est gratuite pour toute commande supérieure à ${free} MAD.`,
    },
    {
      question: `Puis-je payer à la livraison à ${city.nameFr} ?`,
      answer:   city.delivery.codAvailable
        ? `Oui, le paiement à la livraison (cash on delivery) est disponible à ${city.nameFr} sur toutes vos commandes. Préparez le montant exact pour le livreur.`
        : `Le paiement à la livraison n'est pas disponible pour ${city.nameFr}. Veuillez utiliser la carte bancaire en ligne.`,
    },
    {
      question: `Remo.ma livre-t-il dans toute la région de ${city.region} ?`,
      answer:   `Oui, Remo.ma livre à ${city.nameFr} et dans toutes les villes voisines : ${city.nearbyCities.join(', ')}. Le délai peut varier légèrement selon la distance.`,
    },
    {
      question: `Comment suivre ma commande à ${city.nameFr} ?`,
      answer:   `Dès l'expédition de votre commande vers ${city.nameFr}, vous recevrez un SMS de confirmation avec un lien de suivi en temps réel.`,
    },
  ];

  const faqsAr = [
    {
      question: `ما هو وقت التوصيل في ${city.nameAr}؟`,
      answer:   `التوصيل في ${city.nameAr} يستغرق من ${city.delivery.standardMin} إلى ${city.delivery.standardMax} ساعة. ${city.delivery.noteAr ?? ''}`,
    },
    {
      question: `ما هو سعر التوصيل في ${city.nameAr}؟`,
      answer:   `التوصيل إلى ${city.nameAr} يكلف ${fee}. مجاني لأي طلب يتجاوز ${free} درهم.`,
    },
    {
      question: `هل يمكنني الدفع عند الاستلام في ${city.nameAr}؟`,
      answer:   city.delivery.codAvailable
        ? `نعم، الدفع عند الاستلام متاح في ${city.nameAr} على جميع الطلبات. جهز المبلغ المطلوب للمندوب.`
        : `الدفع عند الاستلام غير متاح في ${city.nameAr}. يرجى استخدام البطاقة البنكية عبر الإنترنت.`,
    },
    {
      question: `هل ريمو.ما يوصل في منطقة ${city.regionAr}؟`,
      answer:   `نعم، ريمو.ما يوصل إلى ${city.nameAr} وجميع المدن المجاورة: ${city.nearbyCities.join('، ')}. قد يختلف الوقت قليلاً حسب المسافة.`,
    },
    {
      question: `كيف أتابع طلبي في ${city.nameAr}؟`,
      answer:   `بمجرد شحن طلبك نحو ${city.nameAr}، ستستلم رسالة SMS تأكيدية مع رابط تتبع فوري.`,
    },
  ];

  const faqs = isAr ? faqsAr : faqsFr;

  return {
    '@context': 'https://schema.org',
    '@type':    'FAQPage',
    name:       isAr
      ? `أسئلة شائعة — التوصيل إلى ${name}`
      : `FAQ — Livraison à ${name}`,
    mainEntity: faqs.map(({ question, answer }) => ({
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
      ? 'نوصل إلى جميع مدن المغرب: الدار البيضاء، الرباط، مراكش، طنجة، أكادير، فاس وأكثر من 200 مدينة.'
      : 'Nous livrons dans toutes les villes du Maroc : Casablanca, Rabat, Marrakech, Tanger, Agadir, Fès et plus de 200 villes.',
    offers: {
      '@type':       'AggregateOffer',
      lowPrice:      '10',
      highPrice:     '30',
      priceCurrency: 'MAD',
      offerCount:    '6',
    },
  };
}
