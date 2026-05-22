/**
 * ════════════════════════════════════════════════════════════════
 *  SEO SCHEMA LIBRARY — Remo.ma
 *  Pure JSON-LD builder functions — Server-side only, no JSX
 * ════════════════════════════════════════════════════════════════
 */

// ── Site constants ────────────────────────────────────────────────────────────

export const SITE_URL      = 'https://remo.ma';
export const SITE_NAME_FR  = 'Remo.ma';
export const SITE_NAME_AR  = 'ريمو.ما';
export const SITE_LOGO     = 'https://remo.ma/logo.png';
export const SITE_EMAIL    = 'contact@remo.ma';
export const SITE_COUNTRY  = 'MA';
export const SITE_CURRENCY = 'MAD';

// ── Organization ─────────────────────────────────────────────────────────────

export function buildOrganizationSchema(locale: string) {
  const isAr = locale === 'ar';
  return {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'OnlineBusiness'],
    '@id': `${SITE_URL}/#organization`,
    name: isAr ? SITE_NAME_AR : SITE_NAME_FR,
    alternateName: isAr ? SITE_NAME_FR : SITE_NAME_AR,
    url: SITE_URL,
    logo: {
      '@type': 'ImageObject',
      '@id': `${SITE_URL}/#logo`,
      url: SITE_LOGO,
      width: 400,
      height: 100,
      caption: SITE_NAME_FR,
    },
    image: SITE_LOGO,
    description: isAr
      ? 'ريمو.ما — متجر إلكتروني مغربي للتسوق بأفضل الأسعار. إلكترونيات، ملابس، منزل وأكثر.'
      : 'Remo.ma — E-commerce marocain premium. Électronique, mode, maison et plus aux meilleurs prix.',
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer service',
        availableLanguage: ['French', 'Arabic'],
        areaServed: SITE_COUNTRY,
        email: SITE_EMAIL,
      },
    ],
    address: {
      '@type': 'PostalAddress',
      addressCountry: SITE_COUNTRY,
    },
    foundingDate: '2024',
    areaServed: {
      '@type': 'Country',
      name: isAr ? 'المغرب' : 'Maroc',
      identifier: 'MA',
    },
    sameAs: [
      'https://www.instagram.com/remo.ma',
      'https://www.facebook.com/remo.ma',
      'https://www.tiktok.com/@remo.ma',
    ],
    knowsAbout: isAr
      ? ['التجارة الإلكترونية', 'الإلكترونيات', 'الأزياء', 'المنزل والديكور', 'الرياضة']
      : ['E-commerce', 'Électronique', 'Mode', 'Maison & Décoration', 'Sport'],
  };
}

// ── WebSite ───────────────────────────────────────────────────────────────────

export function buildWebSiteSchema(locale: string) {
  const isAr = locale === 'ar';
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: isAr ? SITE_NAME_AR : SITE_NAME_FR,
    description: isAr
      ? 'تسوق أونلاين في المغرب — أفضل الأسعار، توصيل سريع'
      : 'Boutique en ligne au Maroc — Meilleurs prix, livraison rapide',
    publisher: { '@id': `${SITE_URL}/#organization` },
    inLanguage: [
      { '@type': 'Language', name: 'French', alternateName: 'fr' },
      { '@type': 'Language', name: 'Arabic', alternateName: 'ar' },
    ],
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/${locale}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

// ── LocalBusiness ─────────────────────────────────────────────────────────────

export function buildLocalBusinessSchema(locale: string) {
  const isAr = locale === 'ar';
  return {
    '@context': 'https://schema.org',
    '@type': ['LocalBusiness', 'Store', 'OnlineStore'],
    '@id': `${SITE_URL}/#localbusiness`,
    name: isAr ? SITE_NAME_AR : SITE_NAME_FR,
    url: SITE_URL,
    logo: SITE_LOGO,
    image: SITE_LOGO,
    description: isAr
      ? 'متجر إلكتروني مغربي — توصيل سريع، دفع عند الاستلام متاح'
      : 'E-commerce marocain — Livraison rapide, paiement à la livraison disponible',
    priceRange: 'MAD',
    currenciesAccepted: 'MAD',
    paymentAccepted: isAr
      ? 'الدفع عند الاستلام، بطاقة بنكية'
      : 'Paiement à la livraison, Carte bancaire',
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'MA',
    },
    areaServed: {
      '@type': 'Country',
      name: isAr ? 'المغرب' : 'Maroc',
    },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],
      opens: '00:00',
      closes: '23:59',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.8',
      reviewCount: '1240',
      bestRating: '5',
      worstRating: '1',
    },
  };
}

// ── BreadcrumbList ────────────────────────────────────────────────────────────

export interface BreadcrumbItem {
  name: string;
  url?: string;
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      ...(item.url ? { item: item.url } : {}),
    })),
  };
}

// ── Product ───────────────────────────────────────────────────────────────────

export interface ProductSchemaInput {
  name: string;
  description: string;
  images: string[];
  sku?: string;
  brand?: string;
  price: number;
  originalPrice?: number;
  currency?: string;
  availability: 'InStock' | 'OutOfStock' | 'PreOrder';
  url: string;
  rating?: number;
  reviewCount?: number;
  category?: string;
  condition?: 'NewCondition' | 'UsedCondition' | 'RefurbishedCondition';
}

export function buildProductSchema(input: ProductSchemaInput) {
  const {
    name, description, images, sku, brand, price,
    currency = SITE_CURRENCY, availability, url, rating, reviewCount,
    category, condition = 'NewCondition',
  } = input;

  const offers: Record<string, unknown> = {
    '@type': 'Offer',
    priceCurrency: currency,
    price: price.toString(),
    priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      .toISOString().split('T')[0],
    availability: `https://schema.org/${availability}`,
    itemCondition: `https://schema.org/${condition}`,
    url,
    seller: { '@id': `${SITE_URL}/#organization` },
    shippingDetails: {
      '@type': 'OfferShippingDetails',
      shippingRate: {
        '@type': 'MonetaryAmount',
        value: '0',
        currency: 'MAD',
      },
      deliveryTime: {
        '@type': 'ShippingDeliveryTime',
        handlingTime: {
          '@type': 'QuantitativeValue',
          minValue: 1,
          maxValue: 2,
          unitCode: 'DAY',
        },
        transitTime: {
          '@type': 'QuantitativeValue',
          minValue: 1,
          maxValue: 5,
          unitCode: 'DAY',
        },
      },
      shippingDestination: {
        '@type': 'DefinedRegion',
        addressCountry: 'MA',
      },
    },
    hasMerchantReturnPolicy: {
      '@type': 'MerchantReturnPolicy',
      applicableCountry: 'MA',
      returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
      merchantReturnDays: 14,
      returnMethod: 'https://schema.org/ReturnByMail',
    },
  };

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    description: description.replace(/<[^>]+>/g, '').slice(0, 500),
    image: images,
    offers,
  };

  if (sku)      schema.sku = sku;
  if (brand)    schema.brand = { '@type': 'Brand', name: brand };
  if (category) schema.category = category;

  if (rating && reviewCount && reviewCount >= 3) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: rating.toFixed(1),
      reviewCount,
      bestRating: '5',
      worstRating: '1',
    };
  }

  return schema;
}

// ── ItemList (for category pages) ────────────────────────────────────────────

export interface ItemListEntry {
  name: string;
  url: string;
  image?: string;
}

export function buildItemListSchema(
  name: string,
  url: string,
  items: ItemListEntry[],
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    url,
    numberOfItems: items.length,
    itemListElement: items.slice(0, 20).map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: item.url,
      ...(item.image ? { image: item.image } : {}),
    })),
  };
}

// ── CollectionPage ────────────────────────────────────────────────────────────

export function buildCollectionPageSchema({
  name,
  description,
  url,
  imageUrl,
  locale,
}: {
  name: string;
  description?: string;
  url: string;
  imageUrl?: string;
  locale: string;
}) {
  const isAr = locale === 'ar';
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${url}#collectionpage`,
    name,
    ...(description ? { description: description.replace(/<[^>]+>/g, '').slice(0, 200) } : {}),
    url,
    inLanguage: isAr ? 'ar' : 'fr',
    isPartOf: { '@id': `${SITE_URL}/#website` },
    ...(imageUrl ? { image: imageUrl } : {}),
  };
}

// ── FAQPage ───────────────────────────────────────────────────────────────────

export interface FAQEntry {
  question: string;
  answer: string;
}

export function buildFAQSchema(entries: FAQEntry[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: entries.map((e) => ({
      '@type': 'Question',
      name: e.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: e.answer,
      },
    })),
  };
}

// ── Homepage FAQ entries ──────────────────────────────────────────────────────

export function getHomepageFAQ(locale: string): FAQEntry[] {
  const isAr = locale === 'ar';
  if (isAr) {
    return [
      {
        question: 'هل يمكنني الدفع عند الاستلام؟',
        answer: 'نعم، نقدم خدمة الدفع عند الاستلام في جميع أنحاء المغرب. يمكنك الطلب والدفع عند وصول الطرد.',
      },
      {
        question: 'ما هي مدة التوصيل في المغرب؟',
        answer: 'التوصيل يستغرق عادةً من 24 إلى 72 ساعة حسب مدينتك. الرباط والدار البيضاء وطنجة تستفيد من التوصيل السريع.',
      },
      {
        question: 'هل المنتجات أصلية ومضمونة؟',
        answer: 'نعم، جميع منتجاتنا أصلية 100٪ ومضمونة. نقدم ضمان الجودة وسياسة إرجاع واضحة خلال 14 يوماً.',
      },
      {
        question: 'كيف يمكنني تتبع طلبي؟',
        answer: 'بمجرد شحن طلبك، ستتلقى رسالة نصية أو بريداً إلكترونياً مع رقم التتبع للمتابعة في الوقت الفعلي.',
      },
      {
        question: 'ما هي طرق الدفع المقبولة؟',
        answer: 'نقبل الدفع عند الاستلام، البطاقة البنكية (CMI)، وبطاقات Visa وMastercard المحلية والدولية.',
      },
    ];
  }
  return [
    {
      question: 'Puis-je payer à la livraison ?',
      answer: 'Oui, nous proposons le paiement à la livraison (cash on delivery) dans tout le Maroc. Commandez maintenant et payez à la réception de votre colis.',
    },
    {
      question: 'Quel est le délai de livraison au Maroc ?',
      answer: 'La livraison prend généralement 24 à 72 heures selon votre ville. Rabat, Casablanca et Tanger bénéficient de la livraison express.',
    },
    {
      question: 'Les produits sont-ils garantis et authentiques ?',
      answer: 'Oui, tous nos produits sont 100% authentiques et garantis. Nous offrons une garantie qualité et une politique de retour claire sous 7 jours.',
    },
    {
      question: 'Comment suivre ma commande ?',
      answer: "Dès l'expédition de votre commande, vous recevrez un SMS ou email avec un numéro de suivi pour un tracking en temps réel.",
    },
    {
      question: 'Quels moyens de paiement acceptez-vous ?',
      answer: 'Nous acceptons le paiement à la livraison, la carte bancaire (CMI), et les cartes Visa/Mastercard locales et internationales.',
    },
  ];
}

// ── WebPage (homepage) ────────────────────────────────────────────────────────

export function buildWebPageSchema(locale: string) {
  const isAr = locale === 'ar';
  const url = `${SITE_URL}/${locale}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: isAr
      ? 'ريمو.ما — تسوق أونلاين في المغرب'
      : 'Remo.ma — E-commerce Maroc | Meilleurs prix, livraison rapide',
    description: isAr
      ? 'اكتشف آلاف المنتجات بأفضل الأسعار في المغرب. إلكترونيات، ملابس، منزل وأكثر. دفع عند الاستلام.'
      : 'Découvrez des milliers de produits aux meilleurs prix au Maroc. Électronique, mode, maison et plus. Paiement à la livraison disponible.',
    inLanguage: isAr ? 'ar' : 'fr',
    isPartOf: { '@id': `${SITE_URL}/#website` },
    about: { '@id': `${SITE_URL}/#organization` },
    dateModified: new Date().toISOString().split('T')[0],
    speakable: {
      '@type': 'SpeakableSpecification',
      // Selectors that match actual DOM elements in HeroSection, BrandStatement, SectionHeader
      cssSelector: [
        'h1',
        'h2',
        '[data-speakable]',
        '#brand-manifesto',
        '#hero-headline',
      ],
    },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: isAr ? 'الرئيسية' : 'Accueil',
          item: url,
        },
      ],
    },
  };
}
