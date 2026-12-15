/**
 * lib/catalog/device-index.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * The catalogue as a graph: Brand → Device (phone or tablet model) → Products.
 *
 * Built from the live WooCommerce titles (one light request, see
 * getCatalogRows in lib/woocommerce.server.ts) with the same rule as the rest
 * of the site: a product is FOR a device when its title names that exact
 * model (lib/catalog/models.ts). Nothing is curated by hand, so a new product
 * creates or grows its device page on the next refresh.
 *
 * Feeds /compatibilite (hub), /compatibilite/[device], the sitemap, llms.txt
 * and the product pages' links to their device page.
 * Pure functions, no I/O — server or client.
 */

import { extractModels, networkVersions, type DeviceModel } from './models';

/** One published product, as much as the index needs. */
export interface CatalogRow {
  id:      string;
  name:    string;
  slug:    string;
  price:   number;
  inStock: boolean;
}

export interface DeviceEntry {
  /** URL id: "galaxy-a16", "iphone-16-pro-max", "moto-g24" */
  key:          string;
  /** "Samsung Galaxy A16" */
  label:        string;
  brand:        string;
  /** Published products whose title names this model, in stock first */
  productIds:   string[];
  /** How many of them are in stock */
  inStock:      number;
  /** Lowest / highest price of the in-stock products (0 when none) */
  minPrice:     number;
  maxPrice:     number;
  /** In-stock products whose title names the 4G / 5G version */
  networks:     { '4G': number; '5G': number };
  /** Tablet (iPad, Galaxy Tab, MatePad, Pad…) rather than a phone */
  isTablet:     boolean;
}

export interface BrandEntry {
  brand:   string;
  devices: DeviceEntry[];
  /** In-stock products across the brand's devices (a product can name two) */
  inStock: number;
}

export interface DeviceIndex {
  devices:  DeviceEntry[];
  brands:   BrandEntry[];
  byKey:    Map<string, DeviceEntry>;
  /** Published products / in stock / naming at least one model */
  totals:   { products: number; inStock: number; withModel: number };
}

/**
 * A device page is indexed (and listed in the sitemap and llms.txt) from this
 * many in-stock products. With a single product the page repeats the product
 * page; it stays reachable for visitors and agents, with noindex, follow.
 */
export const MIN_PRODUCTS_TO_INDEX = 2;

const TABLET = /\b(ipad|tab|pad|matepad)\b/i;

/** Brands in the order shoppers in Morocco look for them; others follow A–Z. */
const BRAND_ORDER = ['Samsung', 'Apple', 'Xiaomi', 'Honor', 'Oppo', 'Realme', 'Motorola', 'Google', 'OnePlus', 'Huawei', 'Vivo', 'Nokia', 'Sony', 'Nothing'];

function brandRank(brand: string): number {
  const i = BRAND_ORDER.indexOf(brand);
  return i === -1 ? BRAND_ORDER.length : i;
}

/** Natural order inside a brand: "Galaxy A5" < "Galaxy A16" < "Galaxy S25". */
const collator = new Intl.Collator('fr', { numeric: true, sensitivity: 'base' });

export function buildDeviceIndex(rows: readonly CatalogRow[]): DeviceIndex {
  const acc = new Map<string, { model: DeviceModel; rows: CatalogRow[] }>();
  let withModel = 0;

  for (const row of rows) {
    const models = extractModels(row.name);
    if (models.length) withModel++;
    for (const model of models) {
      const entry = acc.get(model.key) ?? { model, rows: [] };
      entry.rows.push(row);
      acc.set(model.key, entry);
    }
  }

  const devices: DeviceEntry[] = [...acc.values()].map(({ model, rows: list }) => {
    const ordered = [...list].sort((a, b) => Number(b.inStock) - Number(a.inStock) || a.price - b.price);
    const live    = ordered.filter(r => r.inStock);
    const prices  = live.map(r => r.price).filter(p => p > 0);
    const networks = { '4G': 0, '5G': 0 };
    for (const r of live) for (const n of networkVersions(r.name)) networks[n]++;
    return {
      key:        model.key,
      label:      model.label,
      brand:      model.brand,
      productIds: ordered.map(r => r.id),
      inStock:    live.length,
      minPrice:   prices.length ? Math.min(...prices) : 0,
      maxPrice:   prices.length ? Math.max(...prices) : 0,
      networks,
      isTablet:   TABLET.test(model.query),
    };
  });

  devices.sort((a, b) =>
    brandRank(a.brand) - brandRank(b.brand)
    || a.brand.localeCompare(b.brand)
    || collator.compare(a.label, b.label));

  const brands: BrandEntry[] = [];
  for (const device of devices) {
    let brand = brands[brands.length - 1];
    if (!brand || brand.brand !== device.brand) {
      brand = { brand: device.brand, devices: [], inStock: 0 };
      brands.push(brand);
    }
    brand.devices.push(device);
  }
  for (const brand of brands) {
    const ids = new Set<string>();
    for (const d of brand.devices) for (const id of d.productIds) ids.add(id);
    brand.inStock = rows.filter(r => r.inStock && ids.has(r.id)).length;
  }

  return {
    devices,
    brands,
    byKey:  new Map(devices.map(d => [d.key, d])),
    totals: {
      products:  rows.length,
      inStock:   rows.filter(r => r.inStock).length,
      withModel,
    },
  };
}

export function isIndexableDevice(device: DeviceEntry | undefined): boolean {
  return !!device && device.inStock >= MIN_PRODUCTS_TO_INDEX;
}

/** Devices whose page is indexed, most products first (sitemap, llms.txt). */
export function indexableDevices(index: DeviceIndex): DeviceEntry[] {
  return index.devices
    .filter(isIndexableDevice)
    .sort((a, b) => b.inStock - a.inStock || collator.compare(a.label, b.label));
}

export function devicePath(locale: string, key: string): string {
  return `/${locale}/compatibilite/${key}`;
}

/** Arabic brand names, as used in category names (lib/catalog/phone-brands.ts). */
const BRAND_AR: Record<string, string> = {
  Samsung: 'سامسونج', Apple: 'آبل', Xiaomi: 'شاومي', Honor: 'أونر', Oppo: 'أوبو',
  Realme: 'ريلمي', Motorola: 'موتورولا', Google: 'جوجل', OnePlus: 'ون بلس',
  Huawei: 'هواوي', Vivo: 'فيفو', Nokia: 'نوكيا', Sony: 'سوني', Nothing: 'نوثينغ',
  Asus: 'أسوس', TCL: 'تي سي إل', Lenovo: 'لينوفو',
};

export function brandName(brand: string, locale: string): string {
  return locale === 'ar' ? BRAND_AR[brand] ?? brand : brand;
}
