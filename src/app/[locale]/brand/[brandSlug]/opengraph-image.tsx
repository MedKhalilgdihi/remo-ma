/**
 * Dynamic OG Image for Brand Pages
 * Route: /[locale]/brand/[brandSlug]/opengraph-image
 */

import { ImageResponse } from 'next/og';
import { storeShareCard } from '@/lib/iseo/share-card.server';
import { getBrand } from '@/lib/taxonomy';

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

type Props = { params: Promise<{ locale: string; brandSlug: string }> };

export default async function Image({ params }: Props) {
  const { locale, brandSlug } = await params;
  const isAr  = locale === 'ar';
  if (isAr) return storeShareCard(locale); // next/og cannot draw Arabic
  const brand = getBrand(brandSlug);

  const PRIMARY = '#047857'; // brand emerald
  const DARK    = '#0F172A';
  const GRAY    = '#64748B';
  const LIGHT   = '#F8FAFC';

  const brandName  = brand ? (isAr && brand.nameAr ? brand.nameAr : brand.name) : brandSlug;
  const brandColor = brand?.brandColor ?? PRIMARY;
  const initial    = brandName[0]?.toUpperCase() ?? '?';

  const tagline = isAr
    ? `جميع هواتف وأجهزة ${brandName} في المغرب`
    : `Toute la gamme ${brandName} au Maroc`;

  return new ImageResponse(
    (
      <div
        style={{
          display:        'flex',
          width:          '1200px',
          height:         '630px',
          background:     LIGHT,
          fontFamily:     'system-ui, -apple-system, sans-serif',
          alignItems:     'center',
          justifyContent: 'center',
          direction:      isAr ? 'rtl' : 'ltr',
        }}
      >
        {/* Background gradient accent */}
        <div
          style={{
            position:   'absolute',
            top:        '-100px',
            right:      '-100px',
            width:      '500px',
            height:     '500px',
            background: `radial-gradient(circle, ${brandColor}30, transparent 70%)`,
            borderRadius: '50%',
            display:    'flex',
          }}
        />

        {/* Content */}
        <div
          style={{
            display:       'flex',
            flexDirection: 'column',
            alignItems:    'center',
            gap:           '32px',
            textAlign:     'center',
            position:      'relative',
            zIndex:        1,
          }}
        >
          {/* Brand avatar */}
          <div
            style={{
              width:          '160px',
              height:         '160px',
              borderRadius:   '40px',
              background:     brandColor,
              display:        'flex',
              alignItems:     'center',
              justifyContent: 'center',
              color:          'white',
              fontSize:       '72px',
              fontWeight:     '900',
              boxShadow:      `0 24px 64px ${brandColor}60`,
            }}
          >
            {initial}
          </div>

          {/* Brand name */}
          <div
            style={{
              fontSize:    '72px',
              fontWeight:  '900',
              color:       DARK,
              display:     'flex',
              letterSpacing: '-0.03em',
            }}
          >
            {brandName}
          </div>

          {/* Tagline */}
          <div
            style={{
              fontSize:    '28px',
              color:       GRAY,
              fontWeight:  '500',
              display:     'flex',
            }}
          >
            {tagline}
          </div>

          {/* Remo.ma badge */}
          <div
            style={{
              display:      'flex',
              alignItems:   'center',
              gap:          '12px',
              background:   PRIMARY,
              color:        'white',
              fontSize:     '24px',
              fontWeight:   '800',
              padding:      '12px 32px',
              borderRadius: '50px',
            }}
          >
            🇲🇦 Remo.ma
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
