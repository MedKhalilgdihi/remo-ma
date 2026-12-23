/**
 * Which paths get a language prefix — safe to import in the Edge middleware.
 *
 * next-intl adds the language to EVERY path without one: /n-importe-quoi →
 * 308 /fr/n-importe-quoi → 404. Agents and checkers (Hostinger "Visibilité
 * de l'IA", Dec 2026: "A non-existent URL did not return a 404 or 410") see
 * a redirect where a missing page should answer 404 at once. The middleware
 * now adds /fr only to the first segments below, the folders of
 * app/[locale]; any other path answers 404 at the same URL (no redirect).
 *
 * Add the folder here when you add a page under app/[locale]:
 * src/i18n/__tests__/routes.test.ts fails until both lists match.
 */

import { locales } from './config';

export const LOCALE_ROUTE_SEGMENTS = [
  'a-propos',
  'avis',
  'brand',
  'cart',
  'category',
  'checkout',
  'collection',
  'compare',
  'comparer',
  'compatibilite',
  'conditions-generales',
  'confidentialite',
  'contact',
  'deals',
  'guide',
  'livraison',
  'order-confirmation',
  'plan-du-site',
  'product',
  'search',
  'track-order',
  'wishlist',
] as const;

const LOCALIZED = new Set<string>([...LOCALE_ROUTE_SEGMENTS, ...locales]);

/**
 * True when next-intl should handle the path: "/", a path that already has a
 * language (/fr/…, /ar/…), or a page that exists under app/[locale]
 * (/livraison → 308 /fr/livraison). False for anything else (/wp-admin,
 * /xyz-123): the middleware answers the French 404 page at the same URL.
 */
export function isLocalizedRoute(pathname: string): boolean {
  const first = pathname.split('/')[1] ?? '';
  return first === '' || LOCALIZED.has(first);
}
