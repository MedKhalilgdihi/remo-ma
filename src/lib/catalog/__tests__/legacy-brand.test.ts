import { describe, expect, it } from 'vitest';
import type { Category } from '@/types';
import { buildDeviceIndex } from '../device-index';
import { legacyBrandTarget } from '../legacy-brand';
import { devicePagesOf, modelOptions } from '../model-filter';

const row = (id: number, name: string, inStock = true) =>
  ({ id: String(id), name, slug: `p-${id}`, price: 45, inStock });
const cat = (slug: string, productCount: number): Category =>
  ({ id: slug, slug, name: { fr: slug, ar: slug }, imageUrl: '', productCount });

const rows = [
  row(1, 'Coque Silicone Samsung Galaxy A16 - Transparent'),
  row(2, 'Coque Antichoc Noir pour Samsung Galaxy A16'),
  row(3, 'Coque Samsung Galaxy S25 Plus Transparente'),
  row(4, 'Coque Samsung Galaxy A55 Noir', false),
  row(5, 'Coque iPhone 16 Pro Max Silicone'),
  row(6, 'Coque Honor 200 Pro Transparente'),
];
const index = buildDeviceIndex(rows);
const categories = [
  cat('pochette-samsung', 11), cat('coques-samsung', 211), cat('coques-iphone', 104),
  cat('pochette-huawei', 0), cat('pochette-honor', 59),
];

describe('legacyBrandTarget', () => {
  it('sends an old phone page to the page of the same phone', () => {
    expect(legacyBrandTarget({ brand: 'Samsung', seriesType: 'smartphone', device: 'Galaxy A16' }, 'fr', index, categories))
      .toBe('/fr/compatibilite/galaxy-a16');
    expect(legacyBrandTarget({ brand: 'Samsung', seriesType: 'smartphone', device: 'Galaxy S25+' }, 'ar', index, categories))
      .toBe('/ar/compatibilite/galaxy-s25-plus');
    // The taxonomy repeats the brand in some names
    expect(legacyBrandTarget({ brand: 'HONOR', seriesType: 'smartphone', device: 'HONOR 200 Pro' }, 'fr', index, categories))
      .toBe('/fr/compatibilite/honor-200-pro');
    expect(legacyBrandTarget({ brand: 'Apple', seriesType: 'smartphone', device: 'iPhone 16 Pro Max' }, 'fr', index, categories))
      .toBe('/fr/compatibilite/iphone-16-pro-max');
  });

  it('never picks a close but different phone', () => {
    expect(legacyBrandTarget({ brand: 'Samsung', seriesType: 'smartphone', device: 'Galaxy S25' }, 'fr', index, categories))
      .toBe('/fr/category/coques-samsung');
  });

  it('sends brands, series and phones without an in-stock case to the biggest category', () => {
    for (const page of [
      { brand: 'Samsung' },
      { brand: 'Samsung', seriesType: 'smartphone' as const },
      { brand: 'Samsung', seriesType: 'smartphone' as const, device: 'Galaxy A55' },
    ]) expect(legacyBrandTarget(page, 'fr', index, categories)).toBe('/fr/category/coques-samsung');
  });

  it('does not redirect what the shop does not cover', () => {
    expect(legacyBrandTarget({ brand: 'Dell' }, 'fr', index, categories)).toBeNull();
    expect(legacyBrandTarget({ brand: 'Huawei' }, 'fr', index, categories)).toBeNull();               // empty category
    expect(legacyBrandTarget({ brand: 'Samsung', seriesType: 'smartwatch' }, 'fr', index, categories)).toBeNull();
    expect(legacyBrandTarget({ brand: 'Apple', seriesType: 'tablet', device: 'iPad 10' }, 'fr', index, categories)).toBeNull();
    expect(legacyBrandTarget({ brand: 'Apple', seriesType: 'tablet' }, 'fr', index, [...categories, cat('coques-tablette', 20)]))
      .toBe('/fr/category/coques-tablette');
  });

  it('does not redirect when WooCommerce is unreachable', () => {
    expect(legacyBrandTarget({ brand: 'Samsung' }, 'fr', buildDeviceIndex([]), [])).toBeNull();
  });
});

describe('devicePagesOf', () => {
  it('links only to models with an indexed page, in the filter order', () => {
    const more = [...rows, row(7, 'Coque Samsung Galaxy A06 Noir'), row(8, 'Coque Samsung Galaxy A06 Bleu'), row(9, 'Coque Samsung Galaxy A06 Rose')];
    const idx  = buildDeviceIndex(more);
    const opts = modelOptions(more);
    expect(devicePagesOf(opts, idx, 10).map(d => d.key)).toEqual(['galaxy-a06', 'galaxy-a16']);
    expect(devicePagesOf(opts, idx, 1).map(d => d.key)).toEqual(['galaxy-a06']); // 3 products > 2
  });
});
