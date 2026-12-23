/**
 * Dynamic OG Image for Comparison Pages
 * Route: /[locale]/comparer/[slug]/opengraph-image
 *
 * VS-style split layout: product A (left) vs product B (right) with scores.
 * 1200 × 630.
 */

import { ImageResponse } from 'next/og';
import { storeShareCard } from '@/lib/iseo/share-card.server';
import { getComparison } from '@/lib/eeat/comparisons';
import { getExpert } from '@/lib/eeat/experts';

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
  const isAr = locale === 'ar';
  if (isAr) return storeShareCard(locale); // next/og cannot draw Arabic

  const comp   = getComparison(slug);
  const expert = comp ? getExpert(comp.authorId) : undefined;

  const PRIMARY = '#047857'; // brand emerald
  const BLUE    = '#2563EB';
  const GREEN   = '#059669';

  const [p1, p2] = comp?.products ?? [
    { nameFr: 'Produit A', nameAr: 'منتج أ', priceMad: 0, overallScore: 0 },
    { nameFr: 'Produit B', nameAr: 'منتج ب', priceMad: 0, overallScore: 0 },
  ];

  const p1Name = isAr ? p1.nameAr : p1.nameFr;
  const p2Name = isAr ? p2.nameAr : p2.nameFr;

  const authorName = expert
    ? (isAr ? expert.nameAr : expert.nameFr)
    : 'Experts Remo.ma';

  return new ImageResponse(
    (
      <div
        style={{
          display:    'flex',
          width:      '1200px',
          height:     '630px',
          background: '#0F172A',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          direction:  isAr ? 'rtl' : 'ltr',
          overflow:   'hidden',
          position:   'relative',
        }}
      >
        {/* Split background panels */}
        <div style={{ position: 'absolute', left: 0, top: 0, width: '50%', height: '100%', background: `linear-gradient(135deg, ${BLUE}18, transparent)`, display: 'flex' }} />
        <div style={{ position: 'absolute', right: 0, top: 0, width: '50%', height: '100%', background: `linear-gradient(225deg, ${PRIMARY}18, transparent)`, display: 'flex' }} />

        {/* Center VS divider */}
        <div
          style={{
            position:       'absolute',
            left:           '50%',
            top:            '0',
            transform:      'translateX(-50%)',
            width:          '2px',
            height:         '100%',
            background:     'linear-gradient(to bottom, transparent, #334155, transparent)',
            display:        'flex',
          }}
        />

        {/* VS badge */}
        <div
          style={{
            position:       'absolute',
            left:           '50%',
            top:            '50%',
            transform:      'translate(-50%, -50%)',
            width:          '64px',
            height:         '64px',
            background:     '#1E293B',
            border:         `3px solid #334155`,
            borderRadius:   '50%',
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            fontSize:       '22px',
            fontWeight:     '900',
            color:          '#94A3B8',
            zIndex:         10,
          }}
        >
          VS
        </div>

        {/* Product A (left) */}
        <div
          style={{
            display:        'flex',
            flexDirection:  'column',
            justifyContent: 'center',
            alignItems:     'center',
            width:          '50%',
            padding:        '48px 52px 48px 48px',
            gap:            '20px',
          }}
        >
          {/* Score */}
          <div
            style={{
              display:      'flex',
              alignItems:   'center',
              gap:          '8px',
              background:   BLUE + '25',
              border:       `1.5px solid ${BLUE}50`,
              color:        '#93C5FD',
              fontSize:     '15px',
              fontWeight:   '700',
              padding:      '6px 18px',
              borderRadius: '50px',
            }}
          >
            ⭐ {p1.overallScore}/10
          </div>

          {/* Product name */}
          <div
            style={{
              fontSize:   p1Name.length > 30 ? '28px' : '34px',
              fontWeight: '800',
              color:      '#F1F5F9',
              textAlign:  'center',
              lineHeight: '1.25',
              display:    'flex',
            }}
          >
            {p1Name.length > 50 ? p1Name.slice(0, 47) + '…' : p1Name}
          </div>

          {/* Price */}
          {p1.priceMad > 0 && (
            <div
              style={{
                display:    'flex',
                fontSize:   '24px',
                fontWeight: '900',
                color:      BLUE,
              }}
            >
              {p1.priceMad.toLocaleString()} MAD
            </div>
          )}
        </div>

        {/* Product B (right) */}
        <div
          style={{
            display:        'flex',
            flexDirection:  'column',
            justifyContent: 'center',
            alignItems:     'center',
            width:          '50%',
            padding:        '48px 48px 48px 52px',
            gap:            '20px',
          }}
        >
          {/* Score */}
          <div
            style={{
              display:      'flex',
              alignItems:   'center',
              gap:          '8px',
              background:   PRIMARY + '25',
              border:       `1.5px solid ${PRIMARY}50`,
              color:        '#FCA5A5',
              fontSize:     '15px',
              fontWeight:   '700',
              padding:      '6px 18px',
              borderRadius: '50px',
            }}
          >
            ⭐ {p2.overallScore}/10
          </div>

          {/* Product name */}
          <div
            style={{
              fontSize:   p2Name.length > 30 ? '28px' : '34px',
              fontWeight: '800',
              color:      '#F1F5F9',
              textAlign:  'center',
              lineHeight: '1.25',
              display:    'flex',
            }}
          >
            {p2Name.length > 50 ? p2Name.slice(0, 47) + '…' : p2Name}
          </div>

          {/* Price */}
          {p2.priceMad > 0 && (
            <div
              style={{
                display:    'flex',
                fontSize:   '24px',
                fontWeight: '900',
                color:      PRIMARY,
              }}
            >
              {p2.priceMad.toLocaleString()} MAD
            </div>
          )}
        </div>

        {/* Bottom bar: title + brand */}
        <div
          style={{
            position:       'absolute',
            bottom:         0,
            left:           0,
            right:          0,
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'space-between',
            padding:        '18px 48px',
            background:     'rgba(15,23,42,0.9)',
            borderTop:      '1px solid #1E293B',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                display:      'flex',
                background:   GREEN + '25',
                border:       `1.5px solid ${GREEN}50`,
                color:        '#6EE7B7',
                fontSize:     '13px',
                fontWeight:   '700',
                padding:      '4px 12px',
                borderRadius: '50px',
              }}
            >
              {isAr ? 'مقارنة الخبراء' : 'Comparatif Expert'}
            </div>
            <span style={{ fontSize: '14px', color: '#64748B', display: 'flex' }}>
              {isAr ? `بقلم ${authorName}` : `Par ${authorName}`}
            </span>
          </div>

          <div
            style={{
              display:       'flex',
              alignItems:    'center',
              gap:           '10px',
            }}
          >
            <span style={{ fontSize: '13px', color: '#475569', display: 'flex' }}>
              🇲🇦 {isAr ? 'السوق المغربي' : 'Marché marocain'}
            </span>
            <div
              style={{
                fontSize:      '26px',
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

        {/* Top chip */}
        <div
          style={{
            position: 'absolute',
            top:      '24px',
            left:     '50%',
            transform:'translateX(-50%)',
            display:  'flex',
            alignItems:'center',
            gap:      '8px',
            background:'#1E293B',
            border:   '1px solid #334155',
            borderRadius:'50px',
            padding:  '6px 20px',
          }}
        >
          <span style={{ fontSize: '13px', color: '#94A3B8', display: 'flex', fontWeight: '600' }}>
            {isAr ? 'مقارنة المنتجات' : 'Comparatif complet'}
          </span>
        </div>
      </div>
    ),
    { ...size },
  );
}
