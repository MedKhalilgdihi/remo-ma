/**
 * lib/catalog/category-faq.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Short questions and answers for a category page, worded the way people ask
 * a voice assistant or an AI engine ("Où acheter une coque iPhone au Maroc ?",
 * «أين أشتري شاحن في المغرب؟»). Phone brands: buildCategoryFaqs; the other
 * departments (chargers, audio, stands…): buildDepartmentFaqs. ONE source for
 * the visible block and the FAQPage markup (Google and AI engines check that
 * both match).
 *
 * Every number comes from the catalogue (product count, price range, models
 * named in product titles — lib/catalog/model-filter.ts) or from
 * lib/geo/facts.ts. Nothing else is claimed. Pure — server or client.
 */

import { modelsFr, productsAr } from './phone-brands';
import type { ModelOption } from './model-filter';
import {
  deliverySentence,
  paymentSentence,
  returnsSentence,
  shippingFeeSentence,
} from '@/lib/geo/facts';

export interface CategoryFaq {
  q: string;
  a: string;
}

export interface CategoryFaqInput {
  locale: string;
  /** H1 of the page: "Coques iPhone", «أغطية آيفون» */
  name:   string;
  /** Phone brand of the category ("iPhone", «آيفون») — phone-brand categories only */
  brand:  string;
  /** Published products in the category */
  count:  number;
  range:  { min: number; max: number } | null;
  /** Models of the category's brand named in its product titles (see modelsOfBrand) */
  models: readonly ModelOption[];
}

/** Models listed by name in the answer (the rest are counted). */
const MODELS_NAMED = 5;

function dh(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

/** Arabic count + noun agreement: موديل واحد / موديلان / 5 موديلات / 218 موديلاً */
export function modelsAr(n: number): string {
  if (n === 1) return 'موديل واحد';
  if (n === 2) return 'موديلان';
  if (n >= 3 && n <= 10) return `${n} موديلات`;
  return `${n} موديلاً`;
}

function isIphone(brand: string): boolean {
  return brand === 'iPhone' || brand === 'آيفون';
}

/**
 * Models of the category's own brand, from its French label ("iPhone",
 * "Samsung", "Google Pixel"…): a misfiled product (an iPad or HMD case in
 * "Coques iPhone") must not be named as an iPhone model.
 */
export function modelsOfBrand(models: readonly ModelOption[], brandFr: string): ModelOption[] {
  const b = brandFr.toLowerCase();
  return models.filter(m => {
    if (b === 'iphone')       return m.brand === 'Apple' && m.label.startsWith('iPhone');
    if (b === 'google pixel') return m.brand === 'Google';
    if (b === 'redmi')        return m.brand === 'Xiaomi';
    return m.brand.toLowerCase() === b;
  });
}

/** Models with the most products first, then by name (stable). */
function topModels(models: readonly ModelOption[]): string[] {
  return [...models]
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'fr', { numeric: true }))
    .slice(0, MODELS_NAMED)
    .map(m => m.label);
}

export function buildCategoryFaqs(input: CategoryFaqInput): CategoryFaq[] {
  const { name, brand, count, range, models } = input;
  if (count <= 0) return [];

  const faqs: CategoryFaq[] = [];

  if (input.locale === 'ar') {
    // 1. Where to buy — the question people actually ask
    faqs.push({
      q: `أين أشتري ${name} في المغرب؟`,
      a: `في ريمو.ما، متجر مغربي على الإنترنت يوصل إلى كل المدن: ${productsAr(count)}${range ? ` من ${dh(range.min)} إلى ${dh(range.max)} درهماً` : ''}.`,
    });

    // 2. Price
    if (range) {
      faqs.push({
        q: `كم ثمن غطاء ${brand} في المغرب؟`,
        a: `في ريمو.ما من ${dh(range.min)} إلى ${dh(range.max)} درهماً، حسب الموديل ونوع الغطاء. ${shippingFeeSentence('ar')}`,
      });
    }

    // 3. Models covered, from the product titles
    if (models.length >= 2) {
      faqs.push({
        q: `لأي موديلات ${brand} تتوفر الأغطية؟`,
        a: `${models.length === 2 ? 'لموديلين' : `لـ${modelsAr(models.length)}`} حسب أسماء المنتجات، أكثرها منتجات: ${topModels(models).join('، ')}. اختر موديل هاتفك في أعلى الصفحة لترى المنتجات المتوافقة معه فقط.`,
      });
    }

    // 4. Which case fits
    faqs.push({
      q: 'كيف أعرف الغطاء المناسب لهاتفي؟',
      a: `اسم كل غطاء يذكر الموديل المتوافق معه، لأن المقاس ومكان الكاميرا يختلفان من موديل لآخر. تجد اسم موديل هاتفك في ${isIphone(brand) ? '«الإعدادات» ثم «عام» ثم «حول»' : '«الإعدادات» ثم «حول الهاتف»'}.`,
    });

    // 5. Payment, delivery, returns (store facts)
    faqs.push({
      q: 'هل يمكن الدفع عند الاستلام؟ وكم يستغرق التوصيل؟',
      a: `نعم، ${paymentSentence('ar')} ${deliverySentence('ar')}${range ? '' : ` ${shippingFeeSentence('ar')}`} ${returnsSentence('ar')}`,
    });

    return faqs;
  }

  // ── French ──
  faqs.push({
    q: `Où acheter des ${lowerFirst(name)} au Maroc ?`,
    a: `Sur Remo.ma, boutique en ligne marocaine qui livre dans toutes les villes : ${count === 1 ? '1 produit' : `${count} produits`}${range ? ` de ${dh(range.min)} à ${dh(range.max)} DH` : ''}.`,
  });

  if (range) {
    faqs.push({
      q: `Combien coûte une coque ${brand} au Maroc ?`,
      a: `Sur Remo.ma, de ${dh(range.min)} à ${dh(range.max)} DH selon le modèle et le type de coque. ${shippingFeeSentence('fr')}`,
    });
  }

  if (models.length >= 2) {
    faqs.push({
      q: `Quels modèles ${brand} sont couverts ?`,
      a: `${modelsFr(models.length)} d'après les titres des produits, dont les plus fournis : ${topModels(models).join(', ')}. Choisissez votre modèle en haut de la page pour ne voir que les produits compatibles.`,
    });
  }

  faqs.push({
    q: 'Comment savoir quelle coque va sur mon téléphone ?',
    a: `Le titre de chaque coque indique le modèle compatible : la taille et le bloc photo changent d'un modèle à l'autre. Le nom exact de votre modèle se trouve dans ${isIphone(brand) ? 'Réglages › Général › Informations' : 'Paramètres › À propos du téléphone'}.`,
  });

  faqs.push({
    q: 'Peut-on payer à la livraison ? En combien de temps est-on livré ?',
    a: `Oui. ${paymentSentence('fr')} ${deliverySentence('fr')}${range ? '' : ` ${shippingFeeSentence('fr')}`} ${returnsSentence('fr')}`,
  });

  return faqs;
}

export interface DepartmentFaqInput {
  locale: string;
  /** H1 of the page: "Chargeurs et adaptateurs", «الشواحن والمحولات» */
  name:   string;
  /** What people look for there: "un chargeur", «شاحن» (categoryAsk, category-copy.ts) */
  ask:    string;
  count:  number;
  range:  { min: number; max: number } | null;
}

/** Where to buy, at what price, how to pay: for categories that are not a phone brand. */
export function buildDepartmentFaqs({ locale, name, ask, count, range }: DepartmentFaqInput): CategoryFaq[] {
  if (count <= 0) return [];

  if (locale === 'ar') {
    return [
      {
        q: `أين أشتري ${ask} في المغرب؟`,
        a: `في ريمو.ما، متجر مغربي على الإنترنت يوصل إلى كل المدن. في قسم «${name}»: ${productsAr(count)}${range ? ` من ${dh(range.min)} إلى ${dh(range.max)} درهماً` : ''}.`,
      },
      ...(range
        ? [{
            q: `كم ثمن ${ask} في المغرب؟`,
            a: `في ريمو.ما من ${dh(range.min)} إلى ${dh(range.max)} درهماً حسب المنتج. ${shippingFeeSentence('ar')}`,
          }]
        : []),
      {
        q: 'هل يمكن الدفع عند الاستلام؟ وكم يستغرق التوصيل؟',
        a: `نعم، ${paymentSentence('ar')} ${deliverySentence('ar')} ${returnsSentence('ar')}`,
      },
    ];
  }

  return [
    {
      q: `Où acheter ${ask} au Maroc ?`,
      a: `Sur Remo.ma, boutique en ligne marocaine qui livre dans toutes les villes. Rayon « ${name} » : ${count === 1 ? '1 produit' : `${count} produits`}${range ? ` de ${dh(range.min)} à ${dh(range.max)} DH` : ''}.`,
    },
    ...(range
      ? [{
          q: `Quel prix pour ${ask} au Maroc ?`,
          a: `Sur Remo.ma, de ${dh(range.min)} à ${dh(range.max)} DH selon le produit. ${shippingFeeSentence('fr')}`,
        }]
      : []),
    {
      q: 'Peut-on payer à la livraison ? En combien de temps est-on livré ?',
      a: `Oui. ${paymentSentence('fr')} ${deliverySentence('fr')} ${returnsSentence('fr')}`,
    },
  ];
}

/** "Coques iPhone" → "coques iPhone" (keeps brand capitals). */
function lowerFirst(s: string): string {
  return s ? s.charAt(0).toLowerCase() + s.slice(1) : s;
}

/** FAQPage markup with the SAME questions and answers as the page. */
export function buildCategoryFaqSchema(pageUrl: string, faqs: readonly CategoryFaq[]) {
  return {
    '@context':  'https://schema.org',
    '@type':     'FAQPage',
    '@id':       `${pageUrl}#faq`,
    mainEntity:  faqs.map(({ q, a }) => ({
      '@type':        'Question',
      name:           q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
}
