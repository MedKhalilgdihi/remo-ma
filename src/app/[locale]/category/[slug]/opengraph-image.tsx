/**
 * Dynamic OG Image for Category Pages
 * Route: /[locale]/category/[slug]/opengraph-image
 */

import { ImageResponse } from 'next/og';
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
  const isAr    = locale === 'ar';
  if (isAr) return storeShareCard(locale); // next/og cannot draw Arabic

  const category = await getCategoryBySlug(slug).catch(() => null);

  const PRIMARY = '#047857'; // brand emerald
  const DARK    = '#0F172A';

  const name = category
    ? (isAr ? category.name.ar : category.name.fr)
    : slug.replace(/-/g, ' ');

  const tagline = isAr
    ? 'أفضل المنتجات بأفضل الأسعار في المغرب'
    : 'Livraison partout au Maroc, paiement à la livraison';

  return new ImageResponse(
    (
      <div
        style={{
          display:        'flex',
          width:          '1200px',
          height:         '630px',
          fontFamily:     'system-ui, -apple-system, sans-serif',
          direction:      isAr ? 'rtl' : 'ltr',
          overflow:       'hidden',
        }}
      >
        {/* Background */}
        <div
          style={{
            position:   'absolute',
            inset:      0,
            background: `linear-gradient(135deg, ${DARK} 0%, #1e293b 100%)`,
            display:    'flex',
          }}
        />
        <div
          style={{
            position:   'absolute',
            top:        '-50px',
            left:       '-50px',
            width:      '400px',
            height:     '400px',
            background: `radial-gradient(circle, ${PRIMARY}40, transparent 70%)`,
            borderRadius: '50%',
            display:    'flex',
          }}
        />

        {/* Content */}
        <div
          style={{
            display:        'flex',
            flexDirection:  'column',
            justifyContent: 'center',
            flex:           1,
            padding:        '72px 80px',
            gap:            '24px',
            position:       'relative',
            zIndex:         1,
          }}
        >
          {/* Icon */}
          <div style={{ fontSize: '60px', display: 'flex' }}>
            {category?.icon ?? '🛒'}
          </div>

          {/* Category name */}
          <div
            style={{
              fontSize:   name.length > 30 ? '56px' : '72px',
              fontWeight: '900',
              color:      'white',
              lineHeight: '1.1',
              display:    'flex',
            }}
          >
            {name}
          </div>

          {/* Tagline */}
          <div
            style={{
              fontSize:   '26px',
              color:      'rgba(255,255,255,0.7)',
              display:    'flex',
            }}
          >
            {tagline}
          </div>

          {/* Bottom: Remo.ma branding */}
          <div
            style={{
              display:     'flex',
              alignItems:  'center',
              gap:         '16px',
              marginTop:   '16px',
            }}
          >
            <div
              style={{
                fontSize:    '32px',
                fontWeight:  '900',
                color:       PRIMARY,
                display:     'flex',
              }}
            >
              Remo.ma
            </div>
            <div
              style={{
                fontSize: '22px',
                color:    'rgba(255,255,255,0.5)',
                display:  'flex',
              }}
            >
              🇲🇦 Maroc
            </div>
          </div>
        </div>

        {/* Right: Category image */}
        {category?.imageUrl && (
          <div
            style={{
              display:        'flex',
              alignItems:     'center',
              justifyContent: 'center',
              width:          '420px',
              opacity:        0.4,
              position:       'relative',
              zIndex:         1,
            }}
          >
            <img
              src={category.imageUrl}
              alt={name}
              style={{
                width:     '350px',
                height:    '350px',
                objectFit: 'contain',
              }}
            />
          </div>
        )}
      </div>
    ),
    { ...size },
  );
}
