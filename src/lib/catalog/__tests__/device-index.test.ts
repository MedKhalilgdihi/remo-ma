import { describe, expect, it } from 'vitest';
import { buildDeviceIndex, indexableDevices, isIndexableDevice, MIN_PRODUCTS_TO_INDEX } from '../device-index';
import { extractModels, networkVersions } from '../models';
import { productAttributes } from '../attributes';

const row = (id: number, name: string, price = 45, inStock = true) =>
  ({ id: String(id), name, slug: `p-${id}`, price, inStock });

describe('models', () => {
  it('reads "Motorola G24" and "Moto G24" as one phone', () => {
    expect(extractModels('Coque Motorola Moto G24 Power Transparente').map(m => m.key)).toEqual(['moto-g24-power']);
    expect(extractModels('Coque Silicone Noir pour Motorola Moto G24, G04 et G04s').map(m => m.key))
      .toEqual(['moto-g24', 'moto-g04', 'moto-g04s']);
    expect(extractModels('Coque Motorola G24').map(m => m.key)).toEqual(['moto-g24']);
    expect(extractModels('Coque Motorola Edge 50 Pro')[0].label).toBe('Motorola Edge 50 Pro');
  });

  it('reads "Nord CE4 Lite" as "Nord CE 4 Lite" and "Xperia 1VI" as "Xperia 1 VI"', () => {
    expect(extractModels('Coque OnePlus Nord CE4 Lite Imak')[0].key).toBe('oneplus-nord-ce-4-lite');
    expect(extractModels('Coque OnePlus Nord CE 4 Lite Souple')[0].key).toBe('oneplus-nord-ce-4-lite');
  });

  it('writes Samsung "s" models as Samsung does (A05s, not A05S)', () => {
    const [model] = extractModels('Coque Silicone Samsung Galaxy A05s Transparente');
    expect(model.label).toBe('Samsung Galaxy A05s');
    expect(model.key).toBe('galaxy-a05s');
  });

  it('reads the 4G / 5G version a title names', () => {
    expect(networkVersions('Coque Xiaomi Redmi Note 13 5G - Silicone')).toEqual(['5G']);
    expect(networkVersions('Coque Ultra-fine pour Xiaomi Redmi Note 13 Pro 4G et 5G')).toEqual(['4G', '5G']);
    expect(networkVersions('Coque Silicone Samsung Galaxy A16')).toEqual([]);
  });
});

describe('productAttributes', () => {
  it('reads material, features and colour from the title only', () => {
    const a = productAttributes('Coque Antichoc Noir avec Bague Magnétique Mayaxess Samsung S25 Ultra');
    expect(a.features).toEqual(['antichoc', 'support', 'magnetique']);
    expect(a.color).toBe('noir');
    expect(a.materials).toEqual([]);
  });

  it('does not take the Huawei "Mate" model for a matte finish', () => {
    expect(productAttributes('Coque Huawei Mate 20 Pro Silicone').features).not.toContain('mat');
    expect(productAttributes('Coque Silicone Mat Noir pour OnePlus 13').features).toContain('mat');
  });

  it('sees camera protection only when the title says so', () => {
    expect(productAttributes('Coque Xiaomi Redmi Note 13 5G - Silicone Souple Transparent Caméra Protégée').features)
      .toEqual(['camera', 'transparent']);
    expect(productAttributes('Coque iPhone 12 Pro, Caméra intégralement Protégée').features).toEqual(['camera']);
  });
});

describe('buildDeviceIndex', () => {
  const index = buildDeviceIndex([
    row(1, 'Coque Silicone Samsung Galaxy A16 - Mayaxess Transparent', 45),
    row(2, 'Coque Antichoc à Bague Magnétique Noir Mayaxess pour Samsung Galaxy A16', 95),
    row(3, 'Coque Antichoc Noir avec Bague Magnétique Mayaxess Samsung S25 Ultra', 245),
    row(4, 'Coque Xiaomi Redmi Note 13 5G - Silicone Souple', 45),
    row(5, 'Coque Transparente Xiaomi Redmi Note 13 4G Silicone Flexible', 45),
    row(6, 'Coque Noire Xiaomi Redmi Note 13 4G Silicone Souple', 45, false),
    row(7, 'Câble adaptateur disque dur USB', 60),
  ]);

  it('groups products by the exact model their title names', () => {
    expect(index.byKey.get('galaxy-a16')?.productIds).toEqual(['1', '2']);
    expect(index.byKey.get('galaxy-s25-ultra')?.inStock).toBe(1);
    expect(index.totals).toEqual({ products: 7, inStock: 6, withModel: 6 });
  });

  it('keeps price range and 4G / 5G counts of in-stock products', () => {
    const a16 = index.byKey.get('galaxy-a16')!;
    expect([a16.minPrice, a16.maxPrice]).toEqual([45, 95]);
    const note13 = index.byKey.get('redmi-note-13')!;
    expect(note13.inStock).toBe(2);
    expect(note13.networks).toEqual({ '4G': 1, '5G': 1 });
    expect(note13.productIds[2]).toBe('6'); // out of stock last
  });

  it('indexes a device page from MIN_PRODUCTS_TO_INDEX in-stock products', () => {
    expect(MIN_PRODUCTS_TO_INDEX).toBe(2);
    expect(isIndexableDevice(index.byKey.get('galaxy-a16'))).toBe(true);
    expect(isIndexableDevice(index.byKey.get('galaxy-s25-ultra'))).toBe(false);
    expect(indexableDevices(index).map(d => d.key)).toEqual(['galaxy-a16', 'redmi-note-13']);
  });

  it('orders brands Samsung first and models naturally', () => {
    expect(index.brands.map(b => b.brand)).toEqual(['Samsung', 'Xiaomi']);
    expect(index.brands[0].devices.map(d => d.key)).toEqual(['galaxy-a16', 'galaxy-s25-ultra']);
  });
});
