/**
 * lib/catalog/model-filter.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * "Votre modèle" filter of category pages: which phone models a category
 * holds (from the product titles, lib/catalog/models.ts) and which products
 * fit one model. Lets a customer with a Redmi Note 13 see its 12 cases at
 * once instead of paging through 129 pouches.
 *
 * URL: /fr/category/pochette-xiaomi?modele=redmi-note-13
 * Pure functions, no I/O — server or client.
 */

import { extractModels } from './models';

/** Query parameter of the filter. */
export const MODEL_PARAM = 'modele';

export interface ModelOption {
  /** Stable id, the value of ?modele= ("redmi-note-13") */
  key:   string;
  /** "Xiaomi Redmi Note 13" */
  label: string;
  brand: string;
  /** Products of the category that name this model */
  count: number;
}

export interface NamedProduct {
  id:   string;
  name: string;
}

/**
 * Models named by the products of a category, sorted by brand then by name
 * with numbers in order (iPhone 11, 12 … 16 Pro Max).
 */
export function modelOptions(products: readonly NamedProduct[]): ModelOption[] {
  const byKey = new Map<string, ModelOption>();
  for (const p of products) {
    for (const m of extractModels(p.name)) {
      const entry = byKey.get(m.key);
      if (entry) entry.count += 1;
      else byKey.set(m.key, { key: m.key, label: m.label, brand: m.brand, count: 1 });
    }
  }
  return [...byKey.values()].sort((a, b) =>
    a.brand.localeCompare(b.brand) ||
    a.label.localeCompare(b.label, 'fr', { numeric: true, sensitivity: 'base' }),
  );
}

/** Ids of the products whose title names the model, in the given order. */
export function productIdsForModel(products: readonly NamedProduct[], key: string): string[] {
  return products
    .filter(p => extractModels(p.name).some(m => m.key === key))
    .map(p => p.id);
}

/** The ?modele= value when it is a model of this category, else undefined. */
export function activeModel(options: readonly ModelOption[], raw: string | undefined): ModelOption | undefined {
  if (!raw) return undefined;
  const key = raw.trim().toLowerCase();
  return options.find(o => o.key === key);
}
