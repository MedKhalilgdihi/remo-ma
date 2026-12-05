/**
 * REMO.MA — LSO Engine Public API
 * Local Search Optimization for Morocco
 */

// Cities data
export type { MoroccoCity, CityDelivery, CitySlug } from './cities';
export {
  MOROCCO_CITIES,
  CITY_SLUGS,
  getCity,
  getAllCities,
  getCitiesSortedByRank,
  formatDeliveryTime,
  formatDeliveryFee,
  getDeliveryBadge,
} from './cities';

// Schema builders
export {
  buildCityLocalBusinessSchema,
  buildServiceAreaSchema,
  buildCityFAQSchema,
  buildCityBreadcrumbSchema,
  buildCityWebPageSchema,
  buildMoroccoCoverageSchema,
} from './schemas';
