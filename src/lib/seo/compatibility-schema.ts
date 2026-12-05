/**
 * lib/seo/compatibility-schema.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * JSON-LD schema builders for compatibility landing pages.
 *
 * These schemas make Remo.ma's compatibility pages parseable by:
 *  - Google AI Overviews (ItemList + FAQPage)
 *  - Perplexity (speakable text + structured Q&A)
 *  - ChatGPT Browse (BreadcrumbList + Organization)
 *  - Bing Copilot (FAQPage speakable)
 *
 * Output schemas per compatibility page:
 *  1. ItemList     — ordered list of accessory categories
 *  2. FAQPage      — 4 questions that mirror real GEO queries
 *  3. BreadcrumbList — navigation path for context
 *  4. WebPage      — speakable pointers to key answer regions
 */

import { SITE_URL, SITE_NAME_FR, buildBreadcrumbSchema } from './schemas';
import type { DeviceEntity, EcosystemEntity } from '@/lib/knowledge/EntityGraph';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface CompatibilityPageData {
  device:      DeviceEntity;
  ecosystem:   EcosystemEntity | undefined;
  locale:      string;
  categories:  Array<{
    slug:    string;
    nameFr:  string;
    nameAr:  string;
    icon:    string;
    hrefFr:  string;
    hrefAr:  string;
  }>;
}

// ── ItemList schema ───────────────────────────────────────────────────────────

export function buildCompatibilityItemListSchema(data: CompatibilityPageData) {
  const { device, locale, categories } = data;
  const isAr   = locale === 'ar';
  const name   = isAr ? device.nameAr : device.nameFr;
  const pageUrl = `${SITE_URL}/${locale}/compatibilite/${device.id}`;

  return {
    '@context': 'https://schema.org',
    '@type':    'ItemList',
    '@id':      `${pageUrl}#itemlist`,
    name: isAr
      ? `أفضل الإكسسوارات المتوافقة مع ${name}`
      : `Meilleurs accessoires compatibles avec le ${name}`,
    description: isAr
      ? `قائمة شاملة بأفضل الإكسسوارات والحافظات والشواحن المتوافقة مع ${name} في المغرب.`
      : `Sélection complète des accessoires, coques, chargeurs et protections compatibles avec le ${name} au Maroc.`,
    url:            pageUrl,
    numberOfItems:  categories.length,
    itemListOrder:  'https://schema.org/ItemListOrderDescending',
    itemListElement: categories.map((cat, idx) => ({
      '@type':    'ListItem',
      position:   idx + 1,
      name:       isAr ? cat.nameAr : cat.nameFr,
      url:        `${SITE_URL}${isAr ? cat.hrefAr : cat.hrefFr}`,
    })),
  };
}

// ── FAQPage schema — mirrors real GEO queries ─────────────────────────────────

export function buildCompatibilityFAQSchema(data: CompatibilityPageData) {
  const { device, locale, ecosystem } = data;
  const isAr   = locale === 'ar';
  const name   = isAr ? device.nameAr    : device.nameFr;
  const brand  = ecosystem?.brandSlug ?? device.brandSlug;
  const brandNameFr = brand === 'samsung' ? 'Samsung' : brand === 'apple' ? 'Apple' : brand;
  const brandNameAr = brand === 'samsung' ? 'سامسونغ' : brand === 'apple' ? 'آبل' : brand;
  const brandName = isAr ? brandNameAr : brandNameFr;

  const faqsFr = [
    {
      q: `Quelle est la meilleure coque pour le ${name} au Maroc ?`,
      a: `Pour le ${name}, nous recommandons les coques de protection robustes (militaire) pour une protection maximale, ou les coques slim transparentes pour préserver le design. Toutes nos coques ${name} sont disponibles avec livraison rapide au Maroc et paiement à la livraison.`,
    },
    {
      q: `Quels accessoires sont compatibles avec le ${name} ?`,
      a: `Le ${name} est compatible avec les coques sur mesure, les verres trempés, les chargeurs USB-C rapides, et les écouteurs Bluetooth. Remo.ma propose une sélection complète d'accessoires ${brandName} certifiés compatibles avec le ${name}.`,
    },
    {
      q: `Le ${name} est-il compatible MagSafe ?`,
      a: device.relations.some(r => r.targetId === 'magsafe' && r.confidence === 'explicit')
        ? `Oui, le ${name} est nativement compatible MagSafe. Vous pouvez utiliser tous les accessoires MagSafe : chargeurs, supports, portefeuilles. Retrouvez notre sélection MagSafe sur Remo.ma.`
        : `Le ${name} peut fonctionner avec certains accessoires MagSafe via adaptateur. Vérifiez la compatibilité sur la fiche produit.`,
    },
    {
      q: `Où acheter des accessoires pour ${name} au Maroc ?`,
      a: `Remo.ma propose la plus large sélection d'accessoires pour ${name} au Maroc — coques, verres, chargeurs — avec livraison rapide à Casablanca, Rabat, Marrakech et dans tout le Maroc. Paiement à la livraison disponible.`,
    },
  ];

  const faqsAr = [
    {
      q: `ما هو أفضل غطاء لهاتف ${name} في المغرب؟`,
      a: `لهاتف ${name}، نوصي بأغطية الحماية القوية (عسكرية) للحماية القصوى، أو الأغطية الرفيعة الشفافة للحفاظ على التصميم. جميع أغطية ${name} متوفرة مع توصيل سريع في المغرب والدفع عند الاستلام.`,
    },
    {
      q: `ما هي الإكسسوارات المتوافقة مع هاتف ${name}؟`,
      a: `يتوافق ${name} مع الأغطية المخصصة وواقيات الشاشة والشواحن السريعة USB-C وسماعات البلوتوث. تقدم ريمو.ما مجموعة كاملة من الإكسسوارات المعتمدة المتوافقة مع ${name}.`,
    },
    {
      q: `هل ${name} متوافق مع MagSafe؟`,
      a: device.relations.some(r => r.targetId === 'magsafe' && r.confidence === 'explicit')
        ? `نعم، ${name} متوافق بشكل أصلي مع MagSafe. يمكنك استخدام جميع إكسسوارات MagSafe: الشواحن والحوامل والمحافظ.`
        : `قد يعمل ${name} مع بعض إكسسوارات MagSafe عبر محول. تحقق من التوافق في صفحة المنتج.`,
    },
    {
      q: `أين تشتري إكسسوارات ${name} في المغرب؟`,
      a: `يوفر ريمو.ما أوسع تشكيلة من إكسسوارات ${name} في المغرب — أغطية وواقيات وشواحن — مع توصيل سريع في الدار البيضاء والرباط ومراكش وجميع أنحاء المغرب. الدفع عند الاستلام متاح.`,
    },
  ];

  const faqs = isAr ? faqsAr : faqsFr;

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
  const isAr   = locale === 'ar';
  const name   = isAr ? device.nameAr : device.nameFr;
  const pageUrl = `${SITE_URL}/${locale}/compatibilite/${device.id}`;

  return {
    '@context': 'https://schema.org',
    '@type':    'WebPage',
    '@id':      pageUrl,
    name: isAr
      ? `إكسسوارات ${name} — ريمو.ما`
      : `Accessoires ${name} — ${SITE_NAME_FR}`,
    url:         pageUrl,
    inLanguage:  isAr ? 'ar' : 'fr',
    isPartOf:    { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL },
    breadcrumb:  buildBreadcrumbSchema([
      { name: isAr ? 'الرئيسية' : 'Accueil',        url: `${SITE_URL}/${locale}` },
      { name: isAr ? 'دليل التوافق' : 'Compatibilité', url: `${SITE_URL}/${locale}/compatibilite` },
      { name: isAr ? device.nameAr : device.nameFr },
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
    buildCompatibilityItemListSchema(data),
    buildCompatibilityFAQSchema(data),
    buildCompatibilityWebPageSchema(data),
  ];
}
