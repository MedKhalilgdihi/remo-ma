/**
 * lib/seo/compatibility-schema.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * FAQ and JSON-LD for the device pages (/compatibilite/[deviceSlug]).
 *
 * One @graph per page:
 *  1. CollectionPage — about the device, breadcrumb, speakable pointers
 *  2. ItemList       — the cases really sold for it, pointing (@id) to…
 *  3. Product nodes  — one per case: price in MAD, stock, material and colour
 *                      read from the title, isAccessoryOrSparePartFor the
 *                      device (same @id as the product page's Product)
 *  4. FAQPage        — the SAME questions and answers the page shows
 *
 * Every answer is built from the catalogue (titles, prices, stock) and the
 * store facts (lib/geo/facts.ts). Nothing is said about a product that its
 * title does not say. Google requires FAQ markup to match the page: both come
 * from buildCompatibilityFaqs().
 */

import { SITE_URL, SITE_NAME_FR, SITE_CURRENCY, buildBreadcrumbSchema } from './schemas';
import type { DeviceEntry } from '@/lib/catalog/device-index';
import { brandName } from '@/lib/catalog/device-index';
import {
  productAttributes,
  featureLabel,
  materialLabel,
  colorLabel,
  type Feature,
} from '@/lib/catalog/attributes';
import { networkVersions } from '@/lib/catalog/models';
import { productsAr } from '@/lib/catalog/phone-brands';
import {
  deliverySentence,
  shippingFeeSentence,
  paymentSentence,
  returnsSentence,
} from '@/lib/geo/facts';
import type { Product } from '@/types';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface CompatibilityFaq {
  q: string;
  a: string;
}

export interface CompatibilityPageData {
  device:   DeviceEntry;
  locale:   string;
  /** Products shown on the page (in stock first) */
  products: Product[];
  faqs:     CompatibilityFaq[];
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function mad(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

function priceRange(device: DeviceEntry, locale: string): string {
  const { minPrice: min, maxPrice: max } = device;
  if (!(min > 0)) return '';
  if (locale === 'ar') return min === max ? `${mad(min)} درهم` : `من ${mad(min)} إلى ${mad(max)} درهم`;
  return min === max ? `${mad(min)} MAD` : `de ${mad(min)} à ${mad(max)} MAD`;
}

function productName(p: Product, locale: string): string {
  return locale === 'ar' ? (p.name.ar || p.name.fr) : p.name.fr;
}

/** "« Coque X » (45 MAD)" — the product as cited in an answer */
function cite(p: Product, locale: string): string {
  return locale === 'ar'
    ? `«${productName(p, locale)}» (${mad(p.price)} درهم)`
    : `« ${productName(p, locale)} » (${mad(p.price)} MAD)`;
}

/** Device URL id shared by both languages and by the product pages. */
export function deviceEntityId(key: string): string {
  return `${SITE_URL}/#device-${key}`;
}

/** Feature counts across in-stock products, most frequent first. */
export function featureCounts(products: readonly Product[]): Array<{ feature: Feature; count: number }> {
  const counts = new Map<Feature, number>();
  for (const p of products) {
    if (p.status === 'out_of_stock') continue;
    for (const f of productAttributes(p.name.fr).features) counts.set(f, (counts.get(f) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([feature, count]) => ({ feature, count }))
    .sort((a, b) => b.count - a.count);
}

// ── FAQ — one source for the page and the markup ──────────────────────────────

export function buildCompatibilityFaqs(
  device:   DeviceEntry,
  locale:   string,
  products: readonly Product[],
): CompatibilityFaq[] {
  const isAr   = locale === 'ar';
  const name   = device.label;
  const live   = products.filter(p => p.status !== 'out_of_stock');
  const count  = live.length;
  const range  = priceRange(device, locale);
  const faqs: CompatibilityFaq[] = [];

  // 1. What is available
  faqs.push(isAr
    ? {
        q: `ما هي الأغطية المتوفرة لهاتف ${name}؟`,
        a: count > 0
          ? `يتوفر حالياً في ريمو.ما ${productsAr(count)} لهاتف ${name}${range ? `، ${range}` : ''}: ${live.slice(0, 4).map(p => cite(p, locale)).join('، ')}. الموديل المتوافق مذكور في اسم كل منتج.`
          : `لا يتوفر حالياً أي غطاء لهاتف ${name} في ريمو.ما.`,
      }
    : {
        q: `Quelles coques sont disponibles pour le ${name} ?`,
        a: count > 0
          ? `Remo.ma propose actuellement ${count === 1 ? '1 coque ou étui' : `${count} coques et étuis`} pour le ${name}${range ? `, ${range}` : ''} : ${live.slice(0, 4).map(p => cite(p, locale)).join(' ; ')}. Le modèle compatible est écrit dans le titre de chaque produit.`
          : `Aucune coque pour le ${name} n'est disponible sur Remo.ma pour le moment.`,
      });

  // 2. Types, from the words of the titles
  const types = featureCounts(live).filter(t => t.feature !== 'transparent' || live.length > 1);
  if (types.length >= 2) {
    const list = types.slice(0, 5).map(t => `${featureLabel(t.feature, locale).toLowerCase()} (${t.count})`);
    faqs.push(isAr
      ? { q: `ما أنواع الأغطية المتوفرة لهاتف ${name}؟`, a: `حسب أسماء المنتجات: ${list.join('، ')}.` }
      : { q: `Quels types de coques existent pour le ${name} ?`, a: `D'après les titres des produits : ${list.join(', ')}.` });
  }

  // 3. Shock protection — only when a title says so
  const antichoc = live.filter(p => productAttributes(p.name.fr).features.includes('antichoc'));
  if (antichoc.length) {
    faqs.push(isAr
      ? { q: `هل يوجد غطاء مضاد للصدمات لهاتف ${name}؟`, a: `نعم: ${antichoc.slice(0, 3).map(p => cite(p, locale)).join('، ')}.` }
      : { q: `Avez-vous une coque antichoc pour le ${name} ?`, a: `Oui : ${antichoc.slice(0, 3).map(p => cite(p, locale)).join(' ; ')}.` });
  }

  // 4. Camera protection — only when a title says so
  const camera = live.filter(p => productAttributes(p.name.fr).features.includes('camera'));
  if (camera.length) {
    faqs.push(isAr
      ? { q: `هل يوجد غطاء يحمي كاميرا ${name}؟`, a: `نعم، اسم هذا المنتج يذكر حماية الكاميرا: ${camera.slice(0, 3).map(p => cite(p, locale)).join('، ')}.` }
      : { q: `Avez-vous une coque qui protège la caméra du ${name} ?`, a: `Oui, le titre de ces produits l'indique : ${camera.slice(0, 3).map(p => cite(p, locale)).join(' ; ')}.` });
  }

  // 5. 4G / 5G — only when titles name a version
  const n4 = device.networks['4G'];
  const n5 = device.networks['5G'];
  if (n4 + n5 > 0) {
    const unspecified = live.filter(p => networkVersions(p.name.fr).length === 0).length;
    if (isAr) {
      const parts = [
        n5 ? `${productsAr(n5)} لنسخة 5G` : '',
        n4 ? `${productsAr(n4)} لنسخة 4G` : '',
        unspecified ? `${productsAr(unspecified)} دون ذكر النسخة` : '',
      ].filter(Boolean);
      faqs.push({
        q: `هل يناسب غطاء ${name} نسختي 4G و5G؟`,
        a: `ليس دائماً: نسختا 4G و5G من نفس الهاتف قد تختلفان في المقاس أو في مكان الكاميرا. اسم كل غطاء يذكر النسخة إن وُجدت: ${parts.join('، ')}. تجد نسخة هاتفك في الإعدادات ثم «حول الهاتف».`,
      });
    } else {
      const parts = [
        n5 ? `${n5} pour la version 5G` : '',
        n4 ? `${n4} pour la version 4G` : '',
        unspecified ? `${unspecified} sans précision de version` : '',
      ].filter(Boolean);
      faqs.push({
        q: `Une coque pour le ${name} va-t-elle sur les versions 4G et 5G ?`,
        a: `Pas toujours : les versions 4G et 5G d'un même téléphone peuvent avoir des dimensions ou un bloc photo différents. Le titre de chaque coque indique la version quand elle compte : ${parts.join(', ')}. Votre version : Paramètres › À propos du téléphone.`,
      });
    }
  }

  // 6. Other models
  faqs.push(isAr
    ? {
        q: `هل يناسب غطاءٌ مخصص لموديل آخر هاتف ${name}؟`,
        a: `لا، إلا إذا ذكر اسم المنتج ذلك. يختلف الحجم ومكان الأزرار والكاميرا من موديل لآخر، لذا اختر غطاءً يذكر ${name} في اسمه.`,
      }
    : {
        q: `Une coque prévue pour un autre modèle va-t-elle sur le ${name} ?`,
        a: `Non, sauf si son titre le précise. La taille, les boutons et le bloc photo changent d'un modèle à l'autre : choisissez une coque dont le titre indique le ${name}.`,
      });

  // 7. Delivery, payment, returns (store facts)
  faqs.push(isAr
    ? { q: 'ما هي مدة ورسوم التوصيل؟', a: `${deliverySentence('ar')} ${shippingFeeSentence('ar')} ${paymentSentence('ar')} ${returnsSentence('ar')}` }
    : { q: 'Quels sont les délais et les frais de livraison ?', a: `${deliverySentence('fr')} ${shippingFeeSentence('fr')} ${paymentSentence('fr')} ${returnsSentence('fr')}` });

  return faqs;
}

// ── JSON-LD @graph ────────────────────────────────────────────────────────────

export function buildCompatibilityPageSchema(data: CompatibilityPageData) {
  const { device, locale, products, faqs } = data;
  const isAr     = locale === 'ar';
  const name     = device.label;
  const pageUrl  = `${SITE_URL}/${locale}/compatibilite/${device.key}`;
  const deviceId = deviceEntityId(device.key);
  const priced   = products.filter(p => p.slug && p.price > 0);

  const deviceNode = {
    '@type':     'Thing',
    '@id':       deviceId,
    name,
    description: isAr
      ? `${device.isTablet ? 'جهاز لوحي' : 'هاتف'} ${brandName(device.brand, 'ar')}`
      : `${device.isTablet ? 'Tablette' : 'Smartphone'} ${device.brand}`,
  };

  const productNodes = priced.map(p => {
    const url   = `${SITE_URL}/${locale}/product/${p.slug}`;
    const attrs = productAttributes(p.name.fr);
    const image = p.images[0]?.url;
    return {
      '@type': 'Product',
      '@id':   `${url}#product`,
      name:    productName(p, locale),
      url,
      ...(image ? { image } : {}),
      ...(p.sku ? { sku: p.sku } : {}),
      ...(attrs.materials.length ? { material: attrs.materials.map(m => materialLabel(m, locale)).join(', ') } : {}),
      ...(attrs.color ? { color: colorLabel(attrs.color, locale) } : {}),
      isAccessoryOrSparePartFor: {
        '@type': 'Product',
        name,
        brand:   { '@type': 'Brand', name: device.brand },
      },
      offers: {
        '@type':        'Offer',
        price:          p.price.toFixed(2),
        priceCurrency:  SITE_CURRENCY,
        availability:   p.status === 'out_of_stock' ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
        url,
        seller:         { '@id': `${SITE_URL}/#organization` },
      },
    };
  });

  const graph: Record<string, unknown>[] = [
    {
      '@type':     'CollectionPage',
      '@id':       pageUrl,
      url:         pageUrl,
      name:        isAr ? `أغطية وحافظات ${name} — ريمو.ما` : `Coques et étuis ${name} — ${SITE_NAME_FR}`,
      inLanguage:  isAr ? 'ar' : 'fr',
      isPartOf:    { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL },
      about:       { '@id': deviceId },
      ...(productNodes.length ? { mainEntity: { '@id': `${pageUrl}#itemlist` } } : {}),
      breadcrumb:  buildBreadcrumbSchema([
        { name: isAr ? 'الرئيسية' : 'Accueil',               url: `${SITE_URL}/${locale}` },
        { name: isAr ? 'الأغطية حسب الهاتف' : 'Compatibilité', url: `${SITE_URL}/${locale}/compatibilite` },
        { name },
      ]),
      speakable: {
        '@type':     'SpeakableSpecification',
        cssSelector: ['[data-speakable="intro"]', '[data-speakable="faq"]'],
      },
    },
    deviceNode,
  ];

  if (productNodes.length) {
    graph.push({
      '@type':         'ItemList',
      '@id':           `${pageUrl}#itemlist`,
      name:            isAr ? `أغطية وحافظات ${name}` : `Coques et pochettes pour ${name}`,
      numberOfItems:   productNodes.length,
      itemListElement: productNodes.map((node, i) => ({
        '@type':  'ListItem',
        position: i + 1,
        item:     { '@id': node['@id'] },
      })),
    });
    graph.push(...productNodes);
  }

  graph.push({
    '@type':    'FAQPage',
    '@id':      `${pageUrl}#faq`,
    mainEntity: faqs.map(({ q, a }) => ({
      '@type':        'Question',
      name:           q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  });

  return { '@context': 'https://schema.org', '@graph': graph };
}
