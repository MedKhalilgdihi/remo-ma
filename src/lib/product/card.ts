/**
 * card.ts — the product data a product card needs, and nothing more.
 *
 * A Server Component that hands products to a Client Component (ProductCard,
 * ProductRail, ProductGrid…) serialises every field into the page (the RSC
 * payload, a big inline <script>). Full WooCommerce products carry the
 * French and Arabic descriptions (HTML), the short descriptions, the
 * category object and the variants: on the home page (~50 cards) and the
 * category pages (up to 100 products) that was most of the page weight,
 * parsed on the phone's main thread before the page reacts to taps.
 *
 * toCardProduct keeps what ProductCard, QuickViewModal, the cart, the
 * wishlist, the comparator and the category filters read (lib/filters uses
 * brand, tags and prices). The product page still gets the full product.
 */

import type { Product } from '@/types';

/** Photos a card's quick view can browse. */
const CARD_IMAGES = 6;

/** Fields a product may do without (types/index.ts). */
const OPTIONAL = [
  'originalPrice', 'brand', 'tags', 'inSecondItemOffer', 'rating', 'reviewCount',
  'isFeatured', 'isNew', 'isBestSeller', 'salesCount',
] as const satisfies readonly (keyof Product)[];

const NO_DESCRIPTION = { fr: '', ar: '' } as const;

export function toCardProduct(p: Product): Product {
  const card: Product = {
    id:            p.id,
    slug:          p.slug,
    name:          p.name,
    description:   NO_DESCRIPTION,
    price:         p.price,
    originalPrice: p.originalPrice,
    currency:      p.currency,
    images:        p.images.slice(0, CARD_IMAGES).map(({ id, url, alt, position }) => ({ id, url, position, ...(alt && { alt }) })),
    categoryId:    p.categoryId,
    brand:         p.brand,
    sku:           p.sku,
    stock:         p.stock,
    status:        p.status,
    tags:          p.tags,
    inSecondItemOffer: p.inSecondItemOffer,
    rating:        p.rating,
    reviewCount:   p.reviewCount,
    isFeatured:    p.isFeatured,
    isNew:         p.isNew,
    isBestSeller:  p.isBestSeller,
    salesCount:    p.salesCount,
    createdAt:     '',   // dates: read on the server only (sitemap, JSON-LD)
    updatedAt:     '',
  };
  // Absent optional fields would still be serialised as "$undefined", and
  // "isFeatured: false" or an empty list says nothing more than no field.
  for (const key of OPTIONAL) {
    const value = card[key];
    if (value === undefined || value === false || (Array.isArray(value) && !value.length)) delete card[key];
  }
  return card;
}

export function toCardProducts(products: Product[]): Product[] {
  return products.map(toCardProduct);
}
