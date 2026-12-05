/**
 * REMO.MA -- ISEO Image Metadata Engine
 *
 * Generates structured ImageObject JSON-LD schemas for Google Images:
 * - Makes images eligible for Google Image rich results
 * - Improves AI visual understanding (Google Lens, AI crawlers)
 * - Adds licensing info for Google Images "License" badge
 * - Adds creator/credit info for proper attribution
 *
 * Schema: https://schema.org/ImageObject
 * Google guidance: https://developers.google.com/search/docs/appearance/structured-data/image-license-metadata
 */

import type { Product, ProductImage, Category } from '@/types';
import type { ResolvedEntity } from '@/lib/taxonomy/types';
import {
  buildProductAlt,
  buildProductGalleryAlt,
  buildCategoryAlt,
  buildTaxonomyAlt,
} from './alt-text';

const BASE_URL  = 'https://remo.ma';
const SITE_NAME = 'Remo.ma';

// ---- Types ------------------------------------------------------------------

export interface ImageObjectSchema {
  '@context'?: string;
  '@type': 'ImageObject';
  url:              string;
  contentUrl:       string;
  name:             string;
  description:      string;
  caption?:         string;
  width?:           number;
  height?:          number;
  encodingFormat?:  string;
  representativeOfPage?: boolean;
  license:          string;
  acquireLicensePage: string;
  creditText:       string;
  creator: {
    '@type': 'Organization';
    name: string;
    url: string;
  };
}

// ---- Helpers ----------------------------------------------------------------

function guessFormat(url: string): string {
  const ext = url.split('.').pop()?.toLowerCase().split('?')[0];
  const map: Record<string, string> = {
    jpg: 'image/jpeg', jpeg: 'image/jpeg',
    png: 'image/png', webp: 'image/webp',
    avif: 'image/avif', gif: 'image/gif',
  };
  return map[ext ?? ''] ?? 'image/jpeg';
}

function makeImageObject(
  url: string,
  name: string,
  description: string,
  caption: string,
  isRepresentative = false,
): ImageObjectSchema {
  return {
    '@type':                'ImageObject',
    url,
    contentUrl:             url,
    name,
    description,
    caption,
    encodingFormat:         guessFormat(url),
    representativeOfPage:   isRepresentative,
    license:                `${BASE_URL}/legal/images`,
    acquireLicensePage:     `${BASE_URL}/contact`,
    creditText:             SITE_NAME,
    creator: {
      '@type': 'Organization',
      name:    SITE_NAME,
      url:     BASE_URL,
    },
  };
}

// ---- Product image schemas --------------------------------------------------

/**
 * Build ImageObject JSON-LD for all product images.
 * First image is marked representativeOfPage = true.
 */
export function buildProductImageSchemas(
  product: Product,
  locale: 'fr' | 'ar' = 'fr',
): ImageObjectSchema[] {
  if (!product.images || product.images.length === 0) return [];

  const name        = locale === 'ar' ? product.name.ar : product.name.fr;
  const description = locale === 'ar' ? product.description.ar : product.description.fr;
  // Strip HTML from description
  const cleanDesc   = description.replace(/<[^>]+>/g, '').slice(0, 250);

  return product.images.map((img, i) => {
    const altText = buildProductGalleryAlt(product, i, locale, img.alt);
    const caption = i === 0
      ? altText
      : buildProductGalleryAlt(product, i, locale);

    return makeImageObject(
      img.url,
      `${name} - Image ${i + 1}`,
      cleanDesc || name,
      caption,
      i === 0,
    );
  });
}

/**
 * Build a single ImageObject for the main product image.
 * Used in Product JSON-LD's "image" property.
 */
export function buildMainProductImageSchema(
  product: Product,
  locale: 'fr' | 'ar' = 'fr',
): ImageObjectSchema | null {
  const mainImage = product.images[0];
  if (!mainImage) return null;

  const name      = locale === 'ar' ? product.name.ar : product.name.fr;
  const altText   = buildProductAlt(product, locale);

  return makeImageObject(
    mainImage.url,
    name,
    altText,
    altText,
    true,
  );
}

// ---- Category image schemas -------------------------------------------------

export function buildCategoryImageSchema(
  category: Category,
  locale: 'fr' | 'ar' = 'fr',
): ImageObjectSchema | null {
  if (!category.imageUrl) return null;

  const name      = locale === 'ar' ? category.name.ar : category.name.fr;
  const altText   = buildCategoryAlt(category, locale);

  return makeImageObject(
    category.imageUrl,
    name,
    altText,
    altText,
    true,
  );
}

// ---- Taxonomy image schemas -------------------------------------------------

export function buildTaxonomyImageSchema(
  entity: ResolvedEntity,
  imageUrl: string | null,
  locale: 'fr' | 'ar' = 'fr',
): ImageObjectSchema | null {
  if (!imageUrl) return null;

  const altText = buildTaxonomyAlt(entity, locale);
  const name = entity.type === 'brand'
    ? entity.brand.name
    : entity.type === 'series'
      ? entity.series!.name
      : entity.device!.name;

  return makeImageObject(imageUrl, name, altText, altText, true);
}

// ---- Organisation logo schema ----------------------------------------------

export function buildOrganizationLogoSchema(logoUrl: string): ImageObjectSchema {
  return {
    '@type':              'ImageObject',
    url:                  logoUrl,
    contentUrl:           logoUrl,
    name:                 'Remo.ma Logo',
    description:          'Logo officiel de Remo.ma — spécialiste accessoires téléphone et tech au Maroc',
    caption:              'Remo.ma — Coques, chargeurs, écouteurs & smartphones au Maroc',
    encodingFormat:       'image/png',
    representativeOfPage: false,
    license:              `${BASE_URL}/legal/images`,
    acquireLicensePage:   `${BASE_URL}/contact`,
    creditText:           SITE_NAME,
    creator: {
      '@type': 'Organization',
      name:    SITE_NAME,
      url:     BASE_URL,
    },
  };
}

// ---- Image sitemap entry type -----------------------------------------------

export interface ImageSitemapEntry {
  pageUrl:  string;
  images: Array<{
    url:      string;
    caption:  string;
    title:    string;
    geoLocation?: string;
    license?: string;
  }>;
}

/**
 * Build image sitemap entries for a product (all images).
 */
export function buildProductImageSitemapEntries(
  product: Product,
  locale: 'fr' | 'ar' = 'fr',
): ImageSitemapEntry {
  const name    = locale === 'ar' ? product.name.ar : product.name.fr;
  const pageUrl = `${BASE_URL}/${locale}/product/${product.slug}`;

  return {
    pageUrl,
    images: product.images.map((img, i) => ({
      url:         img.url,
      caption:     buildProductGalleryAlt(product, i, locale, img.alt),
      title:       `${name}${i > 0 ? ` - Vue ${i + 1}` : ''}`,
      geoLocation: 'Morocco',
      license:     `${BASE_URL}/legal/images`,
    })),
  };
}
