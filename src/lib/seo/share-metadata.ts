/**
 * lib/seo/share-metadata.ts — what WhatsApp and Facebook show for a shared page
 * ─────────────────────────────────────────────────────────────────────────────
 * Next.js replaces the whole `openGraph` object of the layout as soon as a page
 * writes its own: the share image disappears. And a page without one shows the
 * French title of the homepage. Every page that can be shared goes through here.
 * (The `twitter` tags are filled by Next.js from these ones.)
 */

import type { Metadata } from 'next';
import { SITE_URL } from './schemas';

interface ShareInput {
  locale: string;
  /** Path without the language, "/deals". Leave out for a personal link. */
  path?: string;
  title: string;
  description: string;
  /**
   * The shop's card by default. 'own' when the folder of the page holds its
   * own opengraph-image.tsx: Next.js then fills the image in.
   */
  image?: 'shop' | 'own';
}

export function shareMetadata({ locale, path, title, description, image = 'shop' }: ShareInput): Pick<Metadata, 'openGraph'> {
  const isAr = locale === 'ar';
  const lang = isAr ? 'ar' : 'fr';
  return {
    openGraph: {
      type:     'website',
      siteName: 'Remo.ma',
      locale:   isAr ? 'ar_MA' : 'fr_MA',
      ...(path === undefined ? {} : { url: `${SITE_URL}/${lang}${path}` }),
      title,
      description,
      ...(image === 'shop'
        ? {
            images: [{
              // Drawn by src/app/[locale]/opengraph-image.tsx
              url: `${SITE_URL}/${lang}/opengraph-image`, width: 1200, height: 630, type: 'image/jpeg',
              alt: isAr ? 'ريمو.ما — أغطية وحافظات الهواتف في المغرب' : 'Remo.ma — Coques et pochettes pour téléphone au Maroc',
            }],
          }
        : {}),
    },
  };
}
