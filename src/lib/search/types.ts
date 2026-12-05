/**
 * Shared search types — used by both client components and API routes.
 */

export interface TaxonomySuggestion {
  type:    'brand' | 'series' | 'device';
  id:      string;
  label:   string;     // FR label
  labelAr: string;     // AR label
  sub:     string;     // subtitle (brand name for device/series)
  href:    string;     // canonical taxonomy path (fr-prefixed)
  hrefAr:  string;     // canonical taxonomy path (ar-prefixed)
}
