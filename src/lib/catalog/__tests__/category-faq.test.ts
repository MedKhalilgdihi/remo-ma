import { describe, expect, it } from 'vitest';
import { buildCategoryFaqs, buildCategoryFaqSchema, modelsAr, modelsOfBrand } from '../category-faq';
import type { ModelOption } from '../model-filter';

const models: ModelOption[] = [
  { key: 'iphone-13',     label: 'iPhone 13',     brand: 'Apple', count: 9 },
  { key: 'iphone-15',     label: 'iPhone 15',     brand: 'Apple', count: 14 },
  { key: 'iphone-16-pro', label: 'iPhone 16 Pro', brand: 'Apple', count: 11 },
];

describe('buildCategoryFaqs', () => {
  it('answers the spoken questions in Arabic from catalogue numbers only', () => {
    const faqs = buildCategoryFaqs({
      locale: 'ar', name: 'أغطية آيفون', brand: 'آيفون', count: 120,
      range: { min: 45, max: 249 }, models,
    });
    expect(faqs.map(f => f.q)).toEqual([
      'أين أشتري أغطية آيفون في المغرب؟',
      'كم ثمن غطاء آيفون في المغرب؟',
      'لأي موديلات آيفون تتوفر الأغطية؟',
      'كيف أعرف الغطاء المناسب لهاتفي؟',
      'هل يمكن الدفع عند الاستلام؟ وكم يستغرق التوصيل؟',
    ]);
    expect(faqs[0].a).toContain('120 منتجاً من 45 إلى 249 درهماً');
    // most stocked models first
    expect(faqs[2].a).toContain('لـ3 موديلات');
    expect(faqs[2].a).toContain('iPhone 15، iPhone 16 Pro، iPhone 13');
    expect(faqs[3].a).toContain('«عام»');
  });

  it('writes French questions the way people say them', () => {
    const faqs = buildCategoryFaqs({
      locale: 'fr', name: 'Coques Samsung', brand: 'Samsung', count: 1,
      range: null, models: [],
    });
    expect(faqs.map(f => f.q)).toEqual([
      'Où acheter des coques Samsung au Maroc ?',
      'Comment savoir quelle coque va sur mon téléphone ?',
      'Peut-on payer à la livraison ? En combien de temps est-on livré ?',
    ]);
    expect(faqs[0].a).toContain('1 produit.');
    expect(faqs[1].a).toContain('À propos du téléphone');
    // no price question without a price range: the fees go to the last answer
    expect(faqs[2].a).toMatch(/Frais de livraison/);
  });

  it('shows nothing for an empty category', () => {
    expect(buildCategoryFaqs({ locale: 'fr', name: 'Coques Vivo', brand: 'Vivo', count: 0, range: null, models: [] })).toEqual([]);
  });

  it('marks up exactly the visible questions and answers', () => {
    const faqs = buildCategoryFaqs({ locale: 'fr', name: 'Coques iPhone', brand: 'iPhone', count: 3, range: { min: 45, max: 99 }, models });
    const schema = buildCategoryFaqSchema('https://remo.ma/fr/category/coques-iphone', faqs);
    expect(schema['@type']).toBe('FAQPage');
    expect(schema.mainEntity.map(e => [e.name, e.acceptedAnswer.text])).toEqual(faqs.map(f => [f.q, f.a]));
  });
});

describe('modelsOfBrand', () => {
  it('keeps only the models of the category brand (misfiled products left out)', () => {
    const mixed: ModelOption[] = [
      ...models,
      { key: 'ipad-air-11',    label: 'iPad Air 11',          brand: 'Apple',   count: 20 },
      { key: 'hmd-pulse-pro',  label: 'HMD Pulse Pro',        brand: 'HMD',     count: 20 },
      { key: 'galaxy-a16',     label: 'Samsung Galaxy A16',   brand: 'Samsung', count: 3 },
      { key: 'redmi-note-13',  label: 'Xiaomi Redmi Note 13', brand: 'Xiaomi',  count: 2 },
    ];
    expect(modelsOfBrand(mixed, 'iPhone').map(m => m.key)).toEqual(['iphone-13', 'iphone-15', 'iphone-16-pro']);
    expect(modelsOfBrand(mixed, 'Samsung').map(m => m.key)).toEqual(['galaxy-a16']);
    expect(modelsOfBrand(mixed, 'Redmi').map(m => m.key)).toEqual(['redmi-note-13']);
  });
});

describe('modelsAr', () => {
  it('agrees the noun with the number', () => {
    expect([1, 2, 5, 218].map(modelsAr)).toEqual(['موديل واحد', 'موديلان', '5 موديلات', '218 موديلاً']);
  });
});
