/**
 * lib/iseo/share-card.server.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * The ready-made 1200 × 630 card WhatsApp, Facebook and Google show for a
 * shared page: public/images/partage-{fr,ar}.jpg.
 *
 * Every Arabic opengraph-image route answered 500 until Dec 2026: the library
 * behind next/og cannot shape Arabic letters ("lookupType: 5 - substFormat: 3
 * is not yet supported"). Arabic routes serve this file instead of drawing.
 *
 * The cards state the delivery time, the payment method and the return window
 * of lib/geo/facts.ts: draw them again when one of these changes.
 */

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { SITE_URL } from '@/lib/seo/schemas';

export async function storeShareCard(locale: string): Promise<Response> {
  const file = `partage-${locale === 'ar' ? 'ar' : 'fr'}.jpg`;
  try {
    const image = await readFile(path.join(process.cwd(), 'public', 'images', file));
    return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/jpeg' } });
  } catch {
    // Started from another folder: the web server still has the file
    return Response.redirect(`${SITE_URL}/images/${file}`, 302);
  }
}
