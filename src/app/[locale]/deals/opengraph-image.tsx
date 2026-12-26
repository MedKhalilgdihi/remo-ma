/**
 * Share card of the deals page: the shop's card. The old one promised "-70%" and
 * home appliances, which the shop does not have.
 * Route: /[locale]/deals/opengraph-image — 1200 × 630.
 */

import { storeTitle } from '@/lib/brand/store-scope';
import { storeShareCard } from '@/lib/iseo/share-card.server';

export const revalidate = 86400;
// Drawn at the first request, then cached (without this, Next treats the
// route as dynamic and `revalidate` has no effect).
export function generateStaticParams() {
  return [];
}
export const alt         = storeTitle('fr');
export const contentType = 'image/jpeg';
export const size        = { width: 1200, height: 630 };

type Props = { params: Promise<{ locale: string }> };

export default async function Image({ params }: Props) {
  return storeShareCard((await params).locale);
}
