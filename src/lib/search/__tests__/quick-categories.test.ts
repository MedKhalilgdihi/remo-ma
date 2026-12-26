import { describe, it, expect } from 'vitest';
import type { Category } from '@/types';
import { searchQuickCategories } from '../quick-categories';
import { shortCategoryName } from '@/lib/catalog/phone-brands';

function cat(id: string, slug: string, fr: string, ar: string, count: number, parentId?: string): Category {
  return { id, slug, name: { fr, ar }, imageUrl: '', productCount: count, parentId };
}

// Shape of the WooCommerce categories in December 2026
const CATEGORIES: Category[] = [
  cat('1',  'protection',          'Protection',            'الحماية',          660),
  cat('2',  'coques-samsung',      'Coques Samsung',        'أغطية سامسونج',     153, '1'),
  cat('3',  'pochette-xiaomi',     'Pochette Xiaomi',       'حافظات شاومي',      129, '1'),
  cat('4',  'coques-iphone',       'Coques iPhone',         'أغطية آيفون',       71,  '1'),
  cat('5',  'pochette-samsung',    'Pochette Samsung',      'حافظات سامسونج',    4,   '1'),
  cat('6',  'coques-tablette',     'Coques Tablette',       'أغطية الأجهزة اللوحية', 45, '1'),
  cat('7',  'pochette-iphone',     'Pochette iPhone',       'حافظات آيفون',      0,   '1'),
  cat('8',  'gaming',              'Gaming',                'الألعاب',           3),
  cat('9',  'souris-gaming',       'Souris Gamer',          'فأرات الألعاب',     1,   '8'),
  cat('10', 'telephone-tablette',  'Téléphone & Tablette',  'الهواتف والأجهزة اللوحية', 0),
];

describe('searchQuickCategories', () => {
  it('lists categories that hold products, biggest first, without parents', () => {
    const slugs = searchQuickCategories(CATEGORIES).map(c => c.slug);
    expect(slugs).toEqual([
      'coques-samsung', 'pochette-xiaomi', 'coques-iphone', 'coques-tablette',
      'pochette-samsung', 'souris-gaming',
    ]);
  });

  it('shows one category of each department before the other phone brands', () => {
    const wide = [
      ...CATEGORIES,
      cat('11', 'charge-connectivite', 'Chargeurs et câbles', 'الشواحن والكابلات', 85),
      cat('12', 'chargeurs-rapides',   'Chargeurs',           'الشواحن',            45, '11'),
      cat('13', 'cables',              'Câbles',              'الكابلات',           40, '11'),
      cat('14', 'audio',               'Audio',               'الصوت',              25),
      cat('15', 'ecouteurs-tws',       'Écouteurs',           'السماعات',           15, '14'),
    ];
    expect(searchQuickCategories(wide, 5).map(c => c.slug)).toEqual([
      'coques-samsung', 'chargeurs-rapides', 'ecouteurs-tws', 'pochette-xiaomi', 'coques-iphone',
    ]);
  });

  it('never lists an empty category', () => {
    const slugs = searchQuickCategories(CATEGORIES).map(c => c.slug);
    expect(slugs).not.toContain('pochette-iphone');
    expect(slugs).not.toContain('telephone-tablette');
  });

  it('respects the maximum', () => {
    expect(searchQuickCategories(CATEGORIES, 3)).toHaveLength(3);
  });

  it('returns nothing when WooCommerce returned nothing', () => {
    expect(searchQuickCategories([])).toEqual([]);
  });
});

describe('shortCategoryName', () => {
  it('names brand case categories in French and Arabic', () => {
    const [, samsung, xiaomi, , pochetteSamsung, tablette] = CATEGORIES;
    expect(shortCategoryName(samsung, 'fr')).toBe('Coques Samsung');
    expect(shortCategoryName(samsung, 'ar')).toBe('أغطية سامسونج');
    expect(shortCategoryName(xiaomi, 'fr')).toBe('Coques Xiaomi');
    expect(shortCategoryName(xiaomi, 'ar')).toBe('أغطية شاومي');
    expect(shortCategoryName(pochetteSamsung, 'fr')).toBe('Pochettes Samsung');
    expect(shortCategoryName(pochetteSamsung, 'ar')).toBe('حافظات سامسونج');
    expect(shortCategoryName(tablette, 'ar')).toBe('أغطية الأجهزة اللوحية');
  });
});
