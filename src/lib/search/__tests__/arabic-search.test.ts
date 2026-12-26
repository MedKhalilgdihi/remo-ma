import { describe, it, expect } from 'vitest';
import { fold, hasArabic, namesMatch, parseQuery, searchRows, type SearchRow } from '../arabic-search';

// Names of the live catalogue (December 2026)
const NAMES: readonly (readonly [string, string?])[] = [
  ['Coque Silicone iPhone 16 – Mayaxess Noir', 'غطاء سيليكون أسود لهاتف iPhone 16'],
  ['Coque Transparente iPhone 16 – Protection Silicone', 'غطاء سيليكون شفاف لهاتف iPhone 16'],
  ['Coque Silicone Noir Mayaxess pour iPhone 16 Pro', 'غطاء سيليكون أسود لهاتف iPhone 16 Pro'],
  ['Coque Silicone Souple Noir pour iPhone 16e', 'غطاء سيليكون أسود لهاتف iPhone 16e'],
  ['Coque iPhone 15 + Verre Trempé Transparent – Protection Intégrale', 'طقم حماية لهاتف iPhone 15: غطاء وزجاج للشاشة'],
  ['Coque Silicone Samsung Galaxy S24 Ultra – Transparent', 'غطاء سيليكون شفاف لهاتف Samsung Galaxy S24 Ultra'],
  ['Coque Ultra-fine 0.3mm – Silicone Transparent pour Samsung S24 Plus et S25 Plus', 'غطاء سيليكون شفاف لهواتف Samsung Galaxy S24 Plus وS25 Plus'],
  ['Coque Antichoc Samsung Tab S9 et Tab S9 FE', 'غطاء أسود مضاد للصدمات لأجهزة Samsung Galaxy Tab S9، S9 FE'],
  ['Coque Silicone gel ultra-fine transparente pour Samsung Galaxy S9', 'غطاء سيليكون جل شفاف لهاتف Samsung Galaxy S9'],
  ['Étui Clapet à Coque Détachable Noir pour Samsung Galaxy S23 Ultra', 'حافظة سوداء بغطاء قلاب لهاتف Samsung Galaxy S23 Ultra'],
  ['Glass Protecteur d’Écran en Verre Trempé pour Samsung Galaxy A57 5G', 'واقي شاشة من الزجاج المقوى لهاتف Samsung Galaxy A57 5G'],
  ['Coque Noire Xiaomi Redmi Note 13 4G Silicone Souple', 'غطاء سيليكون أسود لهاتف Xiaomi Redmi Note 13 4G'],
  ['Coque Silicone Antichoc Noir pour Xiaomi Redmi Note 13 5G', 'غطاء سيليكون أسود مضاد للصدمات لهاتف Xiaomi Redmi Note 13 5G'],
  ['Coque Silicone Xiaomi Redmi 13 – Transparent', 'غطاء سيليكون شفاف لهاتف Xiaomi Redmi 13'],
  ['Étui Honor Pad 9 Noir – Clapet Support Rotatif', 'حافظة سوداء بغطاء قلاب مع حامل لجهاز Honor Pad 9'],
  ['Coque OnePlus Nord CE4 Lite Imak – Transparent', 'غطاء شفاف لهاتف OnePlus Nord CE4 Lite'],
  ['Coque Souple Sony Xperia 1 V, Transparent', 'غطاء شفاف لهاتف Sony Xperia 1 V'],
  ['Case Samsung A05 – Coque Fine et Résistante'],            // no Arabic name yet
];

const ROWS: SearchRow[] = NAMES.map(([name, nameAr], i) => ({ id: String(i + 1), name, nameAr, inStock: true, sales: 0 }));
const search = (q: string, options?: { typing?: boolean }) => searchRows(q, ROWS, options).map(r => r.name);

describe('fold', () => {
  it('writes the Arabic letter variants one way', () => {
    expect(fold('آيفون')).toBe(fold('ايفون'));
    expect(fold('أُونَر')).toBe('اونر');
    expect(fold('حافظة شاومى')).toBe('حافظه شاومي');
  });

  it('separates glued words and reads Arabic digits', () => {
    expect(fold('ايفون١٦برو')).toBe('ايفون 16 برو');
    expect(fold('S24+ وS25')).toBe('s24 plus و s25');
    expect(fold('Nord CE4')).toBe('nord ce 4');
  });
});

describe('hasArabic', () => {
  it('leaves French and model queries to WooCommerce', () => {
    expect(hasArabic('coque iphone 16')).toBe(false);
    expect(hasArabic('Étui S24+')).toBe(false);
    expect(hasArabic('غطاء iPhone 16')).toBe(true);
  });
});

describe('parseQuery', () => {
  it('writes the phone in Latin letters', () => {
    expect(parseQuery('غطاء ايفون 16 برو ماكس').device).toBe('iphone 16 pro max');
    expect(parseQuery('كفر سامسونغ اس 24 الترا').device).toBe('samsung s24 ultra');
    expect(parseQuery('جالكسي ايه ١٦').device).toBe('galaxy a16');
    expect(parseQuery('زد فليب 6').device).toBe('z flip 6');
    expect(parseQuery('ون بلس 13').device).toBe('oneplus 13');
  });

  it('drops the words around the product', () => {
    const { terms } = parseQuery('بغيت كوك ديال ايفون 13');
    expect(terms.map(t => t.kind)).toEqual(['shop', 'device', 'device']);
  });
});

describe('searchRows', () => {
  it('finds products by their Arabic name, exact model first', () => {
    const found = search('غطاء ايفون 16');
    expect(found.slice(0, 2).every(n => /iPhone 16 –/.test(n))).toBe(true);
    expect(found[2]).toContain('iPhone 16 Pro');
    expect(found).toHaveLength(3);
    expect(search('غطاء iPhone 16')).toEqual(found);
    expect(search('coque آيفون 16')).toEqual(found);
  });

  it('finds a brand written in Arabic, with or without an Arabic name', () => {
    const found = search('سامسونج');
    expect(found).toHaveLength(7);
    expect(found).toContain('Case Samsung A05 – Coque Fine et Résistante');
    expect(search('سامسو')).toEqual(found);
  });

  it('never shows the case of another phone', () => {
    expect(search('S24 Ultra شفاف')).toEqual(['Coque Silicone Samsung Galaxy S24 Ultra – Transparent']);
    expect(search('سامسونج S9')).toEqual(['Coque Silicone gel ultra-fine transparente pour Samsung Galaxy S9']);
    expect(search('هونر 9')).toEqual([]);
    expect(search('غطاء ايفون 99')).toEqual([]);
    expect(search('غطاء ايربودز')).toEqual([]);
  });

  it('keeps the 4G and 5G versions apart', () => {
    expect(search('نوت 13 5 جي')).toEqual(['Coque Silicone Antichoc Noir pour Xiaomi Redmi Note 13 5G']);
    expect(search('ريدمي نوت 13')).toHaveLength(2);
  });

  it('lists the exact series first', () => {
    expect(search('ريدمي 13')[0]).toBe('Coque Silicone Xiaomi Redmi 13 – Transparent');
  });

  it('forgives a colour, not the kind of product', () => {
    expect(search('غطاء ايفون 15 أحمر')).toHaveLength(1);
    expect(search('زجاج ايفون 16')).toEqual([]);
    expect(search('واقي شاشة سامسونج')).toEqual(['Glass Protecteur d’Écran en Verre Trempé pour Samsung Galaxy A57 5G']);
  });

  it('matches colours in both genders and languages', () => {
    expect(search('حافظة سوداء سامسونج')[0]).toContain('S23 Ultra');
    expect(search('ايفون 16 أسود')[0]).toBe('Coque Silicone iPhone 16 – Mayaxess Noir');
  });

  it('reads model codes however they are spaced', () => {
    expect(search('ون بلس نورد CE 4 لايت')).toHaveLength(1);
    expect(search('سوني 1 v')).toHaveLength(1);
    expect(search('ايفون 16 e')[0]).toContain('16e');
  });

  it('completes a number only while typing', () => {
    expect(search('ايفون 1')).toEqual([]);
    expect(search('ايفون 1', { typing: true })).toHaveLength(5);
  });

  it('puts products in stock first, then best sellers', () => {
    const rows: SearchRow[] = [
      { ...ROWS[0], inStock: false, sales: 50 },
      { ...ROWS[1], sales: 1 },
      { ...ROWS[1], id: '99', sales: 8 },
    ];
    expect(searchRows('ايفون 16', rows).map(r => r.id)).toEqual(['99', '2', '1']);
  });
});

describe('searchRows, outside phone cases', () => {
  // Live catalogue, 26 December 2026
  const more: SearchRow[] = [
    ['Écouteurs Sans Fil Bluetooth TWS PRO V', 'سماعات أذن لاسلكية'],
    ['Vidvie Écouteurs filaires ronde avec micro', 'سماعات أذن سلكية مع ميكروفون'],
    ['Étui Honor Pad 9 Noir – Clapet Support Rotatif', 'حافظة سوداء بغطاء قلاب مع حامل لجهاز Honor Pad 9'],
    ['Support Téléphone Voiture Magnétique', 'حامل هاتف مغناطيسي للسيارة'],
    ['Manette Gaming Sans Fil 2.4G – Joystick', 'يد تحكم لاسلكية للألعاب'],
    ['Routeur Wi-Fi 4G LTE 150 Mbps'],
  ].map(([name, nameAr], i) => ({ id: String(i + 1), name, nameAr, inStock: true, sales: 0 }));
  const find = (q: string) => searchRows(q, more).map(r => r.name);

  it('knows the words of the other departments', () => {
    expect(find('سماعات بلوتوث')).toEqual(['Écouteurs Sans Fil Bluetooth TWS PRO V']);
    expect(find('كيتمان')).toHaveLength(2);
    expect(find('حامل سيارة')).toEqual(['Support Téléphone Voiture Magnétique']);
    expect(find('مانيطة')).toEqual(['Manette Gaming Sans Fil 2.4G – Joystick']);
    expect(find('روتر')).toEqual(['Routeur Wi-Fi 4G LTE 150 Mbps']);
  });

  it('lists the stands before a case that has one', () => {
    expect(find('حامل')[0]).toBe('Support Téléphone Voiture Magnétique');
  });
});

describe('namesMatch', () => {
  it('finds a category from another word or spelling', () => {
    expect(namesMatch('كفر ايفون', ['Coques iPhone', 'أغطية آيفون'])).toBe(true);
    expect(namesMatch('سامسونغ', ['Coques Samsung', 'أغطية سامسونج'])).toBe(true);
    expect(namesMatch('غطاء ايفون 16', ['Coques iPhone', 'أغطية آيفون'])).toBe(false);
    expect(namesMatch('شاومي', ['Coques iPhone', 'أغطية آيفون'])).toBe(false);
  });
});
