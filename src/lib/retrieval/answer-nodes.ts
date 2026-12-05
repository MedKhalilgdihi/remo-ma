/**
 * lib/retrieval/answer-nodes.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Generate structured Q&A nodes from products and guides.
 *
 * Each AnswerNode represents one precise question + concise answer pair.
 * These nodes are:
 *  - Rendered in the PDP "FAQ" tab (server HTML, readable without JS)
 *  - Serialised to ONE FAQPage JSON-LD per page for AI crawlers
 *  - A primary surface for ChatGPT / Gemini / Perplexity citations
 *
 * Rules (GEO audit, Dec 2026):
 *  - Product-specific facts first (price, stock, device fit, brand)
 *  - Store policies come ONLY from lib/geo/facts.ts — never hardcoded here
 *  - No claim we cannot back (no generic "garantie", no inferred fit)
 *  - FAQPage, not QAPage: Google reserves QAPage for a single user-asked
 *    question with community answers; a merchant FAQ is FAQPage.
 */

import type { Product }     from '@/types';
import type { BuyingGuide } from '@/lib/eeat/types';
import type {
  AnswerNode,
  ProductAnswerSurface,
  GuideAnswerSurface,
} from './types';
import {
  deliverySentence,
  shippingFeeSentence,
  paymentSentence,
  returnsSentence,
} from '@/lib/geo/facts';
import { detectNamedDevice, isAccessoryProduct } from '@/lib/geo/devices';

const SITE_URL = 'https://remo.ma';

/** "149" for whole prices, "149.50" otherwise. */
function mad(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

// ── Product answer surface ─────────────────────────────────────────────────────

/**
 * Build the complete set of answer nodes for a product page.
 * Called server-side; result injected as JSON-LD + rendered in ProductTabs.
 */
export function buildProductAnswerSurface(product: Product, locale: string = 'fr'): ProductAnswerSurface {
  const nodes: AnswerNode[] = [
    nodePrice(product),
    nodeAvailability(product),
    nodeDeviceFit(product),
    nodeDeliveryAndPayment(product),
    nodeReturns(product),
    nodeBrand(product),
  ].filter((n): n is AnswerNode => n !== null);

  const pageUrl = `${SITE_URL}/${locale === 'ar' ? 'ar' : 'fr'}/product/${product.slug}`;

  return {
    productId:   product.id,
    productSlug: product.slug,
    nodes,
    jsonLd: buildFAQPageJsonLd(nodes, locale, {
      id:      `${pageUrl}#faq`,
      aboutId: `${pageUrl}#product`,
    }),
  };
}

// ── Guide answer surface ───────────────────────────────────────────────────────

/**
 * Build answer nodes for a buying guide page.
 * Extracted from guide FAQ + criteria.
 */
export function buildGuideAnswerSurface(guide: BuyingGuide, locale: string = 'fr'): GuideAnswerSurface {
  const nodes: AnswerNode[] = [];

  // FAQ items first — most retrieval-oriented
  if (guide.faqs) {
    guide.faqs.forEach((item, idx) => {
      nodes.push({
        id:         `guide__${guide.slug}__faq__${idx}`,
        questionFr: item.questionFr,
        questionAr: item.questionAr,
        answerFr:   item.answerFr,
        answerAr:   item.answerAr,
        confidence: 'high',
        sourceId:   guide.slug,
        sourceType: 'guide',
        schema:     'FAQPage',
      });
    });
  }

  // Top criteria as implicit Q&A
  for (const crit of guide.criteria.slice(0, 3)) {
    nodes.push({
      id:         `guide__${guide.slug}__crit__${crit.id}`,
      questionFr: `Pourquoi le critère "${crit.titleFr}" est-il important ?`,
      questionAr: `لماذا معيار "${crit.titleAr}" مهم؟`,
      answerFr:   crit.contentFr,
      answerAr:   crit.contentAr,
      confidence: 'high',
      sourceId:   guide.slug,
      sourceType: 'guide',
      schema:     'FAQPage',
    });
  }

  return {
    guideSlug: guide.slug,
    nodes,
    jsonLd: buildFAQPageJsonLd(nodes, locale),
  };
}

// ── Individual node builders ───────────────────────────────────────────────────

function base(p: Product, key: string): Pick<AnswerNode, 'id' | 'sourceId' | 'sourceType' | 'schema'> {
  return { id: `${p.slug}__${key}`, sourceId: p.id, sourceType: 'product', schema: 'FAQPage' };
}

function nodePrice(p: Product): AnswerNode | null {
  // Variable products can have price 0 before a variant is chosen — never say "0 MAD"
  if (!(p.price > 0)) return null;
  const discounted = typeof p.originalPrice === 'number' && p.originalPrice > p.price;
  const pct = discounted ? Math.round((1 - p.price / (p.originalPrice as number)) * 100) : 0;
  return {
    ...base(p, 'price'),
    questionFr: `Quel est le prix du ${p.name.fr} au Maroc ?`,
    questionAr: `ما هو سعر ${p.name.ar} في المغرب؟`,
    answerFr: discounted
      ? `Le ${p.name.fr} est vendu ${mad(p.price)} MAD sur Remo.ma, au lieu de ${mad(p.originalPrice as number)} MAD (−${pct} %).`
      : `Le ${p.name.fr} est vendu ${mad(p.price)} MAD sur Remo.ma.`,
    answerAr: discounted
      ? `يُباع ${p.name.ar} بسعر ${mad(p.price)} درهم على Remo.ma بدلاً من ${mad(p.originalPrice as number)} درهم (−${pct}٪).`
      : `يُباع ${p.name.ar} بسعر ${mad(p.price)} درهم على Remo.ma.`,
    confidence: 'high',
  };
}

function nodeAvailability(p: Product): AnswerNode {
  // Same rule as the Product JSON-LD availability (page.tsx) — never diverge
  const inStock = p.status !== 'out_of_stock';
  return {
    ...base(p, 'stock'),
    questionFr: `Le ${p.name.fr} est-il disponible ?`,
    questionAr: `هل ${p.name.ar} متوفر؟`,
    answerFr: inStock
      ? `Oui, le ${p.name.fr} est en stock sur Remo.ma. ${deliverySentence('fr')}`
      : `Le ${p.name.fr} est actuellement en rupture de stock sur Remo.ma.`,
    answerAr: inStock
      ? `نعم، ${p.name.ar} متوفر على Remo.ma. ${deliverySentence('ar')}`
      : `${p.name.ar} غير متوفر حالياً على Remo.ma.`,
    confidence: 'high',
  };
}

/** Only when the product title explicitly names a known device. */
function nodeDeviceFit(p: Product): AnswerNode | null {
  if (!isAccessoryProduct(p.name.fr, p.category?.slug)) return null;
  const device = detectNamedDevice(p.name.fr);
  if (!device) return null;
  return {
    ...base(p, 'fit'),
    questionFr: `Le ${p.name.fr} est-il compatible avec le ${device.nameFr} ?`,
    questionAr: `هل ${p.name.ar} متوافق مع ${device.nameAr}؟`,
    answerFr:   `Oui, le ${p.name.fr} est conçu pour le ${device.nameFr} (modèle indiqué dans la désignation du produit).`,
    answerAr:   `نعم، ${p.name.ar} مصمم لـ ${device.nameAr} (الطراز مذكور في اسم المنتج).`,
    confidence: 'high',
  };
}

function nodeDeliveryAndPayment(p: Product): AnswerNode {
  return {
    ...base(p, 'delivery'),
    questionFr: `Comment se faire livrer le ${p.name.fr} et comment payer ?`,
    questionAr: `كيف يتم توصيل ${p.name.ar} وكيف أدفع؟`,
    answerFr:   `${deliverySentence('fr')} ${shippingFeeSentence('fr')} ${paymentSentence('fr')}`,
    answerAr:   `${deliverySentence('ar')} ${shippingFeeSentence('ar')} ${paymentSentence('ar')}`,
    confidence: 'high',
  };
}

function nodeReturns(p: Product): AnswerNode {
  return {
    ...base(p, 'returns'),
    questionFr: `Puis-je retourner le ${p.name.fr} ?`,
    questionAr: `هل يمكنني إرجاع ${p.name.ar}؟`,
    answerFr:   `Oui. ${returnsSentence('fr')}`,
    answerAr:   `نعم. ${returnsSentence('ar')}`,
    confidence: 'high',
  };
}

function nodeBrand(p: Product): AnswerNode | null {
  if (!p.brand) return null;
  return {
    ...base(p, 'brand'),
    questionFr: `Quelle est la marque du ${p.name.fr} ?`,
    questionAr: `ما هي العلامة التجارية لـ${p.name.ar}؟`,
    answerFr:   `Le ${p.name.fr} est un produit de la marque ${p.brand}.`,
    answerAr:   `${p.name.ar} منتج من علامة ${p.brand} التجارية.`,
    confidence: 'high',
  };
}

// ── JSON-LD builders ──────────────────────────────────────────────────────────

/**
 * @deprecated QAPage is for a single user-asked question with community
 * answers. Product/guide FAQs use buildFAQPageJsonLd. Kept for API stability.
 */
export function buildQAPageJsonLd(nodes: AnswerNode[], slug: string, locale: string = 'fr'): object {
  void slug;
  return buildFAQPageJsonLd(nodes, locale);
}

export interface FAQPageJsonLdOptions {
  /** Stable @id, e.g. `${pageUrl}#faq` */
  id?:      string;
  /** @id of the entity this FAQ is about, e.g. `${pageUrl}#product` */
  aboutId?: string;
}

export function buildFAQPageJsonLd(
  nodes:   AnswerNode[],
  locale:  string = 'fr',
  options: FAQPageJsonLdOptions = {},
): Record<string, unknown> {
  const isAr = locale === 'ar';
  return {
    '@context':   'https://schema.org',
    '@type':      'FAQPage',
    ...(options.id      ? { '@id':  options.id } : {}),
    ...(options.aboutId ? { about: { '@id': options.aboutId } } : {}),
    'inLanguage': isAr ? 'ar' : 'fr',
    'mainEntity': nodes
      .filter(n => n.confidence !== 'low')
      .map(n => ({
        '@type':          'Question',
        'name':           isAr ? n.questionAr : n.questionFr,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text':  isAr ? n.answerAr : n.answerFr,
        },
      })),
  };
}
