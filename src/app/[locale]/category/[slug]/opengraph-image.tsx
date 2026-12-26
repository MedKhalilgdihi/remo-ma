/**
 * Share card of a category page (WhatsApp, Facebook, Google).
 * Route: /[locale]/category/[slug]/opengraph-image — 1200 × 630.
 */

import { titleShareCard } from '@/lib/brand/share-card';
import { storeShareCard } from '@/lib/iseo/share-card.server';
import { getCategoryBySlug } from '@/lib/woocommerce.server';

// Node.js runtime and a one-day cache (Dec 2026): on the edge runtime each of
// these routes ran in its own sandbox (memory held for good) and the card was
// drawn again on every request from a crawler or a link preview.
export const revalidate = 86400;
// No card is drawn at build time: each one is drawn on its first request,
// then served from the cache (without this, Next treats the route as
// dynamic and `revalidate` has no effect).
export function generateStaticParams() {
  return [];
}
export const contentType = 'image/jpeg';
export const size        = { width: 1200, height: 630 };

type Props = { params: Promise<{ locale: string; slug: string }> };

export default async function Image({ params }: Props) {
  const { locale, slug } = await params;
  if (locale === 'ar') return storeShareCard(locale); // next/og cannot draw Arabic

  const category = await getCategoryBySlug(slug).catch(() => null);
  return titleShareCard(category?.name.fr ?? slug.replace(/-/g, ' '));
}
