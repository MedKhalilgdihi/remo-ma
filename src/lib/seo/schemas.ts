/**
 * ════════════════════════════════════════════════════════════════
 *  SEO SCHEMA LIBRARY — Remo.ma
 *  Pure JSON-LD builder functions — Server-side only, no JSX
 *
 *  GEO: every policy value (returns, shipping, delivery) comes from
 *  lib/geo/facts.ts so JSON-LD, visible copy and llms.txt never disagree.
 * ════════════════════════════════════════════════════════════════
 */

import {
  RETURN_WINDOW_DAYS,
  RETURNS_ARE_FREE,
  SHIPPING_FEE_MIN,
  qualifiesForFreeShipping,
  SHIPPING_FEE_MAX,
  DELIVERY_DAYS_MIN,
  DELIVERY_DAYS_MAX,
  HANDLING_DAYS_MAX,
  getPublicWhatsAppNumber,
  getSocialLinks,
} from '@/lib/geo/facts';
import { getStoreFAQ } from '@/lib/geo/faq';
import type { Product } from '@/types';

// ── Site constants ────────────────────────────────────────────────────────────

export const SITE_URL      = 'https://remo.ma';
export const SITE_NAME_FR  = 'Remo.ma';
export const SITE_NAME_AR  = 'ريمو.ما';
/**
 * The store's name as people say it, without the ".ma": voice assistants
 * (Siri, Google Assistant, Gemini) and AI answers match a spoken "Remo" /
 * "ريمو" to the entity through these. Real names only — no keywords.
 */
export const SITE_SPOKEN_NAMES = ['Remo', 'ريمو'] as const;

/** Every other name of the store, for Organization and WebSite alternateName. */
export function siteAlternateNames(isAr: boolean): string[] {
  return [isAr ? SITE_NAME_FR : SITE_NAME_AR, ...SITE_SPOKEN_NAMES];
}
export const SITE_LOGO     = 'https://remo.ma/logo.png';
export const SITE_EMAIL    = 'contact@remo.ma';
export const SITE_COUNTRY  = 'MA';
export const SITE_CURRENCY = 'MAD';

// ── Merchant return policy (shared by Organization + every Offer) ────────────

export function buildMerchantReturnPolicy() {
  return {
    '@type':              'MerchantReturnPolicy',
    applicableCountry:    SITE_COUNTRY,
    returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
    merchantReturnDays:   RETURN_WINDOW_DAYS,
    returnMethod:         'https://schema.org/ReturnByMail',
    returnFees:           RETURNS_ARE_FREE
      ? 'https://schema.org/FreeReturn'
      : 'https://schema.org/ReturnFeesCustomerResponsibility',
  };
}

// ── Social profiles (sameAs) ─────────────────────────────────────────────────
// Instagram and Facebook come from lib/geo/facts.ts (given by the owner), the
// same links as the footer icons. TikTok and YouTube only from the environment
// (_TIKTOK_URL, _YOUTUBE_URL), so only profiles the shop really owns are
// published.

const SOCIAL_URL = /^https:\/\/(www\.)?(instagram|facebook|tiktok|youtube)\.com\/[^\s]+$/i;

export function socialProfiles(): string[] {
  const { instagram, facebook } = getSocialLinks();
  return [
    instagram,
    facebook,
    process.env.NEXT_PUBLIC_TIKTOK_URL,
    process.env.NEXT_PUBLIC_YOUTUBE_URL,
  ].filter((url): url is string => !!url && SOCIAL_URL.test(url));
}

// ── Organization ─────────────────────────────────────────────────────────────
// One canonical entity for the business. OnlineStore is the most specific
// schema.org type (OnlineStore → OnlineBusiness → Organization) and is the
// type Google recommends for online-only merchants. Organization is listed
// first as well: readers that do not resolve schema.org subtypes (Hostinger
// "Visibilité de l'IA" scan of Dec 14, 2026: "No Organization or
// LocalBusiness node") match the @type string itself.

export function buildOrganizationSchema(locale: string) {
  const isAr = locale === 'ar';
  const whatsapp = getPublicWhatsAppNumber();
  return {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'OnlineStore'],
    '@id': `${SITE_URL}/#organization`,
    name: isAr ? SITE_NAME_AR : SITE_NAME_FR,
    alternateName: siteAlternateNames(isAr),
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
      ? 'ريمو.ما — متجر إلكتروني مغربي لأغطية وحافظات وإكسسوارات الهواتف الذكية، مع التوصيل لكل المدن والدفع عند الاستلام.'
      : 'Remo.ma — Boutique en ligne marocaine de coques, pochettes et accessoires pour smartphones, livrés partout au Maroc avec paiement à la livraison.',
    // Top-level email/telephone too: some readers (AI visibility checkers,
    // knowledge panels) only look at the Organization itself.
    email: SITE_EMAIL,
    ...(whatsapp ? { telephone: `+${whatsapp}` } : {}),
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer service',
        availableLanguage: ['French', 'Arabic'],
        areaServed: SITE_COUNTRY,
        email: SITE_EMAIL,
        // Only published when NEXT_PUBLIC_WHATSAPP_NUMBER holds a real number
        ...(whatsapp ? { telephone: `+${whatsapp}` } : {}),
        // Contact page (footer link "Nous contacter")
        url: `${SITE_URL}/${isAr ? 'ar' : 'fr'}/contact`,
      },
    ],
    // City from the owner's WordPress FAQ ("basée à Rabat"); no street
    // address is published by the owner.
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Rabat',
      addressRegion: 'Rabat-Salé-Kénitra',
      addressCountry: SITE_COUNTRY,
    },
    hasMerchantReturnPolicy: buildMerchantReturnPolicy(),
    foundingDate: '2024',
    areaServed: {
      '@type': 'Country',
      name: isAr ? 'المغرب' : 'Maroc',
      identifier: 'MA',
    },
    // Official profiles only — see socialProfiles(). The old list
    // named accounts nobody had checked; a wrong sameAs ties the shop to
    // someone else's page in Google's Knowledge Graph and in AI answers.
    ...(socialProfiles().length ? { sameAs: socialProfiles() } : {}),
    knowsAbout: isAr
      ? ['الهواتف الذكية', 'أغطية الهاتف', 'حافظات الهاتف', 'زجاج حماية الشاشة', 'أغطية الأجهزة اللوحية']
      : ['Smartphones', 'Coques & Protection', 'Pochettes de téléphone', 'Verres trempés', 'Coques pour tablettes'],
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
    // Google reads WebSite.alternateName for the site name shown in results.
    alternateName: siteAlternateNames(isAr),
    description: isAr
      ? 'متجر إلكتروني في المغرب لأغطية وإكسسوارات الهواتف، مع الدفع عند الاستلام'
      : 'Boutique en ligne au Maroc de coques et accessoires pour téléphones, avec paiement à la livraison',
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
/**
 * @deprecated No longer rendered (see SiteSchemas). Remo.ma is online-only:
 * LocalBusiness requires a street address, and a second business entity with
 * a different @id splits the brand entity that AI engines try to resolve.
 * Kept only for backwards compatibility with existing imports/tests.
 */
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
      ? 'الدفع عند الاستلام'
      : 'Paiement à la livraison',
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
    // aggregateRating removed — was hardcoded (4.8/1240), not from real reviews.
    // Google penalizes fabricated aggregate ratings. Only use real WC review data
    // (see buildProductSchema which uses actual WC aggregateRating).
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
  /** Devices named in the title → isAccessoryOrSparePartFor (see lib/geo/devices.ts) */
  compatibleDevices?: Array<{ name: string; brand?: string; url?: string }>;
}

export function buildProductSchema(input: ProductSchemaInput) {
  const {
    name, description, images, sku, brand, price,
    currency = SITE_CURRENCY, availability, url, rating, reviewCount,
    category, condition = 'NewCondition', compatibleDevices,
  } = input;

  // Validate price — Google requires a positive numeric price for Offer
  // to be valid. WooCommerce variable products can have price=0 before
  // variant selection; in that case we omit the price field gracefully.
  const validPrice = typeof price === 'number' && isFinite(price) && price > 0;

  // priceValidUntil: 90 days from today (Google recommends keeping this fresh)
  const priceValidUntil = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
    .toISOString().split('T')[0];

  const offers: Record<string, unknown> = {
    '@type':          'Offer',
    priceCurrency:    currency,
    ...(validPrice ? { price: price.toFixed(2), priceValidUntil } : {}),
    availability:     `https://schema.org/${availability}`,
    itemCondition:    `https://schema.org/${condition}`,
    url,
    seller: { '@id': `${SITE_URL}/#organization` },
    // Shipping: fee depends on city (see SHIPPING_ZONES in lib/geo/facts.ts,
    // mirrored from checkout). Handling + transit add up to the city range.
    shippingDetails: {
      '@type': 'OfferShippingDetails',
      // Free from FREE_SHIPPING_THRESHOLD: a product at that price ships free.
      shippingRate: validPrice && qualifiesForFreeShipping(price)
        ? { '@type': 'MonetaryAmount', value: '0', currency: SITE_CURRENCY }
        : {
            '@type':    'MonetaryAmount',
            value:      String(SHIPPING_FEE_MIN),   // cheapest zone (Rabat/Salé/Témara)
            currency:   SITE_CURRENCY,
            maxValue:   String(SHIPPING_FEE_MAX),   // all other cities
          },
      deliveryTime: {
        '@type': 'ShippingDeliveryTime',
        handlingTime: {
          '@type':    'QuantitativeValue',
          minValue:   0,
          maxValue:   HANDLING_DAYS_MAX,
          unitCode:   'DAY',
        },
        transitTime: {
          '@type':    'QuantitativeValue',
          minValue:   DELIVERY_DAYS_MIN,
          maxValue:   Math.max(DELIVERY_DAYS_MIN, DELIVERY_DAYS_MAX - HANDLING_DAYS_MAX),
          unitCode:   'DAY',
        },
      },
      shippingDestination: {
        '@type':          'DefinedRegion',
        addressCountry:   SITE_COUNTRY,
      },
    },
    hasMerchantReturnPolicy: buildMerchantReturnPolicy(),
  };

  const schema: Record<string, unknown> = {
    '@context':   'https://schema.org',
    '@type':      'Product',
    '@id':        `${url}#product`,
    name,
    description:  description.replace(/<[^>]+>/g, '').slice(0, 500),
    image:        images.length ? images : undefined,
    offers,
  };

  if (sku)      schema.sku      = sku;
  if (brand)    schema.brand    = { '@type': 'Brand', name: brand };
  if (category) schema.category = category;

  // Device fit — isAccessoryOrSparePartFor is the schema.org property for
  // "this accessory is for that product" (compatibleWith is not a Product
  // property). Only pass devices named explicitly in the product title.
  if (compatibleDevices && compatibleDevices.length > 0) {
    schema.isAccessoryOrSparePartFor = compatibleDevices.map(d => ({
      '@type': 'Product',
      name:    d.name,
      ...(d.brand ? { brand: { '@type': 'Brand', name: d.brand } } : {}),
      // The model's page on Remo.ma (/compatibilite/…): every case for it
      ...(d.url ? { url: d.url } : {}),
    }));
  }

  // aggregateRating: relaxed to ≥ 1 review (Google accepts any positive count)
  if (rating && reviewCount && reviewCount >= 1) {
    schema.aggregateRating = {
      '@type':       'AggregateRating',
      ratingValue:   rating.toFixed(1),
      reviewCount:   reviewCount,
      bestRating:    '5',
      worstRating:   '1',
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

// ── Product offers list (homepage) ───────────────────────────────────────────
// The products shown on a page, each with its price in MAD, so agents and
// AI checkers read prices from the HTML without running JavaScript. Each
// Product is a top-level node of the homepage @graph (readers such as the
// Hostinger scan only look at top-level nodes, not inside ItemList) and
// reuses the @id of its product page (one entity per product). The ItemList
// keeps the order shown on the page and points to the Products by @id. The
// return policy comes from the seller (Organization.hasMerchantReturnPolicy).

export const PRODUCT_OFFERS_LIST_MAX = 12;

export interface ProductOffersGraph {
  /** ItemList (homepage order) whose items reference the Product nodes */
  list: Record<string, unknown>;
  /** One Product node per product, each with an Offer (price, MAD, stock) */
  products: Record<string, unknown>[];
}

export function buildProductOffersGraph(products: Product[], locale: string): ProductOffersGraph | null {
  const isAr = locale === 'ar';
  const seen = new Set<string>();
  const items = products
    .filter(p => {
      if (!p.slug || !(p.price > 0) || seen.has(p.slug)) return false;
      seen.add(p.slug);
      return true;
    })
    .slice(0, PRODUCT_OFFERS_LIST_MAX);

  if (items.length === 0) return null;

  const nodes = items.map(p => {
    const url = `${SITE_URL}/${locale}/product/${p.slug}`;
    const image = p.images[0]?.url;
    return {
      '@type': 'Product',
      '@id': `${url}#product`,
      name: isAr ? (p.name.ar || p.name.fr) : p.name.fr,
      url,
      ...(image ? { image } : {}),
      offers: {
        '@type': 'Offer',
        price: p.price.toFixed(2),
        priceCurrency: SITE_CURRENCY,
        availability: p.status === 'out_of_stock'
          ? 'https://schema.org/OutOfStock'
          : 'https://schema.org/InStock',
        url,
        seller: { '@id': `${SITE_URL}/#organization` },
      },
    };
  });

  return {
    list: {
      '@type': 'ItemList',
      '@id': `${SITE_URL}/${locale}#products`,
      name: isAr ? 'منتجات الصفحة الرئيسية وأسعارها' : 'Produits de la page d’accueil et leurs prix',
      numberOfItems: nodes.length,
      itemListElement: nodes.map((node, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: { '@id': node['@id'] },
      })),
    },
    products: nodes,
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

export function buildFAQSchema(entries: FAQEntry[], locale: string = 'fr') {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'inLanguage': locale === 'ar' ? 'ar' : 'fr',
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

/**
 * Homepage FAQ — delegated to lib/geo/faq.ts, the same source the visible
 * FAQSection renders, so markup and on-page text are always identical.
 */
export function getHomepageFAQ(locale: string): FAQEntry[] {
  return getStoreFAQ(locale);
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
      ? 'Remo.ma — أغطية وحافظات وإكسسوارات الهواتف في المغرب'
      : 'Remo.ma — Coques, pochettes et accessoires smartphone au Maroc',
    // What the shop really sells: it named phones, chargers and earphones
    // until Dec 2026, which the catalogue does not hold
    description: isAr
      ? 'أغطية وحافظات وزجاج حماية لهواتف آيفون وسامسونج وشاومي وأونر وأوبو، وأغطية للأجهزة اللوحية. الدفع عند الاستلام في المغرب.'
      : 'Coques, pochettes et verres trempés pour iPhone, Samsung, Xiaomi, Honor et Oppo, et coques pour tablettes. Paiement à la livraison au Maroc.',
    inLanguage: isAr ? 'ar' : 'fr',
    isPartOf: { '@id': `${SITE_URL}/#website` },
    about: { '@id': `${SITE_URL}/#organization` },
    dateModified: new Date().toISOString().split('T')[0],
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['h1', '[data-speakable]'],
    },
  };
}

// ── ItemPage (product detail page) ────────────────────────────────────────────
// Connects the page to its Product (@id `${url}#product`) and exposes the
// real WooCommerce modification date — an honest freshness signal for
// AI engines (never "today" by default).

export interface ItemPageSchemaInput {
  url:            string;
  name:           string;
  locale:         string;
  datePublished?: string;
  dateModified?:  string;
  imageUrl?:      string;
}

function toIsoDate(value?: string): string | undefined {
  if (!value) return undefined;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}

export function buildItemPageSchema(input: ItemPageSchemaInput) {
  const published = toIsoDate(input.datePublished);
  const modified  = toIsoDate(input.dateModified);
  return {
    '@context':  'https://schema.org',
    '@type':     'ItemPage',
    '@id':       `${input.url}#webpage`,
    url:         input.url,
    name:        input.name,
    inLanguage:  input.locale === 'ar' ? 'ar' : 'fr',
    isPartOf:    { '@id': `${SITE_URL}/#website` },
    mainEntity:  { '@id': `${input.url}#product` },
    publisher:   { '@id': `${SITE_URL}/#organization` },
    ...(published ? { datePublished: published } : {}),
    ...(modified  ? { dateModified:  modified  } : {}),
    ...(input.imageUrl
      ? { primaryImageOfPage: { '@type': 'ImageObject', url: input.imageUrl } }
      : {}),
  };
}
