/**
 * GET /image-sitemap.xml
 *
 * Google Image Sitemap — lists all product images for Google Images indexing.
 * Format: https://developers.google.com/search/docs/crawling-indexing/sitemaps/image-sitemaps
 *
 * Benefits:
 * - Faster Google Images discovery (bypasses crawl delay)
 * - Explicit caption and title for each image
 * - Geographic targeting (geoLocation: Morocco)
 * - Licensing metadata
 *
 * Structure:
 *   <url>
 *     <loc>product page URL</loc>
 *     <image:image>
 *       <image:loc>image CDN URL</image:loc>
 *       <image:caption>semantic caption</image:caption>
 *       <image:title>SEO title</image:title>
 *       <image:geo_location>Morocco</image:geo_location>
 *     </image:image>
 *   </url>
 *
 * Refreshed every 6 hours via ISR (product inventory changes frequently).
 */

import { NextResponse } from 'next/server';
import { getProducts } from '@/lib/woocommerce.server';
import { MAX_CATALOG_PAGES } from '@/lib/catalog/limits';
import { buildProductGalleryAlt } from '@/lib/iseo';

export const dynamic    = 'force-dynamic';
export const revalidate = 21600; // 6 hours

const BASE_URL = 'https://remo.ma';

function esc(str: string): string {
  return str
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const products: Awaited<ReturnType<typeof getProducts>> = [];

  // Every published product (the old version stopped at 500 of 663).
  // 50 per page keeps each cached response under the 2 MB fetch-cache limit.
  const PER_PAGE = 50;
  for (let page = 1; page <= MAX_CATALOG_PAGES; page++) {
    const batch = await getProducts(
      { per_page: PER_PAGE, page, status: 'publish' },
      { revalidate: 21600 },
    ).catch(() => [] as Awaited<ReturnType<typeof getProducts>>);
    products.push(...batch);
    if (batch.length < PER_PAGE) break;
  }

  const urlEntries: string[] = [];

  for (const product of products) {
    if (!product.images || product.images.length === 0) continue;

    const pageUrl  = `${BASE_URL}/fr/product/${esc(product.slug)}`;
    const name     = product.name.fr;

    const imageBlocks = product.images
      .slice(0, 10) // max 10 images per URL per Google guidelines
      .map((img, i) => {
        const caption = esc(buildProductGalleryAlt(product, i, 'fr', img.alt));
        const title   = esc(`${name}${i > 0 ? ` - Vue ${i + 1}` : ''}`);
        const imgUrl  = esc(img.url);

        return `    <image:image>
      <image:loc>${imgUrl}</image:loc>
      <image:caption>${caption}</image:caption>
      <image:title>${title}</image:title>
      <image:geo_location>Morocco</image:geo_location>
    </image:image>`;
      })
      .join('\n');

    urlEntries.push(`  <url>
    <loc>${pageUrl}</loc>
${imageBlocks}
  </url>`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
>
${urlEntries.join('\n')}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type':  'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=21600, s-maxage=21600, stale-while-revalidate=3600',
      'X-Sitemap-Type': 'image',
      'X-Total-Images': String(products.reduce((n, p) => n + (p.images?.length ?? 0), 0)),
    },
  });
}
