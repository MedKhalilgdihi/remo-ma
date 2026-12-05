/**
 * REMO.MA -- ISEO (Image Search Optimization) Engine
 * Public API barrel -- import everything from here
 *
 * @example
 * import { buildProductAlt, buildProductImageSchemas, buildProductSocialMeta } from '@/lib/iseo';
 */

// ---- Alt text engine --------------------------------------------------------
export {
  buildProductAlt,
  buildProductGalleryAlt,
  buildProductThumbAlt,
  buildCategoryAlt,
  buildTaxonomyAlt,
  buildOgAlt,
  buildLogoAlt,
  buildGalleryAltFromName,
} from './alt-text';

// ---- Image metadata (JSON-LD) -----------------------------------------------
export type {
  ImageObjectSchema,
  ImageSitemapEntry,
} from './image-metadata';
export {
  buildProductImageSchemas,
  buildMainProductImageSchema,
  buildCategoryImageSchema,
  buildTaxonomyImageSchema,
  buildOrganizationLogoSchema,
  buildProductImageSitemapEntries,
} from './image-metadata';

// ---- OG / social image builder ----------------------------------------------
export type {
  OgImageMeta,
  SocialImageSet,
  ProductSocialMeta,
} from './og-image';
export {
  buildProductSocialMeta,
  buildCategorySocialMeta,
  buildTaxonomySocialMeta,
  buildPinterestMeta,
  buildTwitterCardMeta,
  buildDefaultOgImages,
} from './og-image';
