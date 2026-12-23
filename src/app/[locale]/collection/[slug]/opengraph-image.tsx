/**
 * Dynamic OG Image for Campaign Collection Pages
 * Route: /[locale]/collection/[slug]/opengraph-image
 *
 * High-energy branded campaign card with:
 * - Campaign emoji + name
 * - Discount badge
 * - Brand colors per campaign
 * 1200 × 630.
 */

import { ImageResponse } from 'next/og';
import { storeShareCard } from '@/lib/iseo/share-card.server';
import { getCampaign } from '@/lib/smo/campaigns';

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
  const campaign = getCampaign(slug);

  const PRIMARY   = campaign?.color          ?? '#047857'; // brand emerald
  const SECONDARY = campaign?.colorSecondary ?? '#F97316';
  const DARK      = '#0F172A';

  const name    = campaign ? (isAr ? campaign.nameAr    : campaign.nameFr)    : slug;
  const tagline = campaign ? (isAr ? campaign.taglineAr : campaign.taglineFr) : '';
  const emoji   = campaign?.emoji ?? '🛍️';
  const badge   = campaign
    ? (isAr ? campaign.discountBadgeAr : campaign.discountBadgeFr)
    : null;

  return new ImageResponse(
    (
      <div
        style={{
          display:    'flex',
          width:      '1200px',
          height:     '630px',
          background: `linear-gradient(135deg, ${DARK} 0%, #111827 100%)`,
          fontFamily: 'system-ui, -apple-system, sans-serif',
          direction:  isAr ? 'rtl' : 'ltr',
          overflow:   'hidden',
          position:   'relative',
        }}
      >
        {/* Background glow */}
        <div style={{ position: 'absolute', top: '-150px', left: '50%', transform: 'translateX(-50%)', width: '900px', height: '700px', background: `radial-gradient(ellipse, ${PRIMARY}30, transparent 65%)`, display: 'flex' }} />
        <div style={{ position: 'absolute', bottom: '-100px', right: '-100px', width: '400px', height: '400px', background: `radial-gradient(circle, ${SECONDARY}20, transparent 65%)`, display: 'flex' }} />

        {/* Top accent line */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '5px', background: `linear-gradient(90deg, ${PRIMARY}, ${SECONDARY}, ${PRIMARY})`, display: 'flex' }} />

        {/* Main content */}
        <div
          style={{
            display:        'flex',
            flexDirection:  'column',
            justifyContent: 'center',
            alignItems:     'center',
            flex:           1,
            padding:        '60px 64px',
            gap:            '28px',
            position:       'relative',
          }}
        >
          {/* Emoji */}
          <div
            style={{
              fontSize:       '72px',
              display:        'flex',
              filter:         'drop-shadow(0 0 24px rgba(255,255,255,0.3))',
            }}
          >
            {emoji}
          </div>

          {/* Campaign name */}
          <div
            style={{
              fontSize:      '60px',
              fontWeight:    '900',
              color:         '#F8FAFC',
              textAlign:     'center',
              letterSpacing: '-0.02em',
              lineHeight:    '1.1',
              display:       'flex',
            }}
          >
            {name}
          </div>

          {/* Tagline */}
          {tagline && (
            <div
              style={{
                fontSize:  '22px',
                color:     '#94A3B8',
                textAlign: 'center',
                maxWidth:  '800px',
                display:   'flex',
              }}
            >
              {tagline}
            </div>
          )}

          {/* Badge */}
          {badge && (
            <div
              style={{
                display:      'flex',
                background:   PRIMARY,
                color:        'white',
                fontSize:     '28px',
                fontWeight:   '900',
                padding:      '12px 36px',
                borderRadius: '50px',
                letterSpacing: '0.02em',
              }}
            >
              {badge}
            </div>
          )}
        </div>

        {/* Bottom bar */}
        <div
          style={{
            position:       'absolute',
            bottom:         0,
            left:           0,
            right:          0,
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'space-between',
            padding:        '16px 48px',
            background:     'rgba(15,23,42,0.9)',
            borderTop:      `2px solid ${PRIMARY}40`,
          }}
        >
          <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
            <span style={{ fontSize: '15px', color: '#64748B', display: 'flex' }}>
              🇲🇦 {isAr ? 'التوصيل لجميع مدن المغرب' : 'Livraison partout au Maroc'}
            </span>
            <span style={{ fontSize: '15px', color: '#64748B', display: 'flex' }}>
              💳 {isAr ? 'الدفع عند الاستلام' : 'Paiement à la livraison'}
            </span>
          </div>
          <div
            style={{
              fontSize:      '28px',
              fontWeight:    '900',
              color:         PRIMARY,
              letterSpacing: '-0.02em',
              display:       'flex',
            }}
          >
            Remo.ma
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
