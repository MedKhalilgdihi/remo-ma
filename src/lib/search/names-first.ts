/**
 * lib/search/names-first.ts
 * WooCommerce searches names and descriptions and lists the newest first:
 * since the shop sells more than cases, "iPhone 16" opened on a keyboard and
 * earphones that only mention it. Products whose NAME holds every word of the
 * query come first; the order is otherwise kept. Pure.
 */

import { fold } from './arabic-search';

export function namesFirst<T extends { name: { fr: string } }>(query: string, products: readonly T[]): T[] {
  const asked = fold(query).split(' ').filter(Boolean);
  if (!asked.length) return [...products];
  const last  = asked.length - 1;

  const named = (product: T): boolean => {
    const words = fold(product.name.fr).split(' ');
    // The last word may be unfinished ("galaxy s2"), or singular ("chargeur")
    return asked.every((word, i) => words.some(w => (i === last ? w.startsWith(word) : w === word)));
  };
  const first = products.filter(named);
  return first.length ? [...first, ...products.filter(p => !first.includes(p))] : [...products];
}
