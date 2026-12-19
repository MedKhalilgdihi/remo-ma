/**
 * Dynamic OG Image for Deals Page
 * Route: /[locale]/deals/opengraph-image
 *
 * High-energy promo visual with fire motif, discount badges, urgency.
 * 1200 × 630.
 */

import { ImageResponse } from 'next/og';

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

type Props = { params: Promise<{ locale: string }> };

export default async function Image({ params }: Props) {
  const { locale } = await params;
  const isAr = locale === 'ar';

  const PRIMARY = '#047857'; // brand emerald
  const ORANGE  = '#F97316';
  const YELLOW  = '#EAB308';
  const DARK    = '#0F172A';

  const headline = isAr
    ? 'أفضل العروض اليوم'
    : 'Meilleures offres du jour';

  const sub = isAr
    ? 'تخفيضات حصرية — إلكترونيات، هواتف، أجهزة منزلية'
    : 'Réductions exclusives — Électronique, smartphones, électroménager';

  const badges = isAr
    ? ['-30%', '-50%', '-70%', '⚡ Flash']
    : ['-30%', '-50%', '-70%', '⚡ Flash'];

  return new ImageResponse(
    (
      <div
        style={{
          display:    'flex',
          width:      '1200px',
          height:     '630px',
          background: `linear-gradient(135deg, ${DARK} 0%, #1a0a0a 50%, ${DARK} 100%)`,
          fontFamily: 'system-ui, -apple-system, sans-serif',
          direction:  isAr ? 'rtl' : 'ltr',
          overflow:   'hidden',
          position:   'relative',
        }}
      >
        {/* Background: warm glow */}
        <div style={{ position: 'absolute', top: '-100px', left: '50%', transform: 'translateX(-50%)', width: '800px', height: '500px', background: `radial-gradient(ellipse, ${PRIMARY}35, transparent 70%)`, display: 'flex' }} />

        {/* Decorative discount circles floating */}
        {[
          { top: '30px',  right: '60px',  size: '90px',  pct: '-40%', color: ORANGE },
          { top: '200px', right: '30px',  size: '70px',  pct: '-25%', color: PRIMARY },
          { top: '400px', right: '120px', size: '80px',  pct: '-60%', color: YELLOW },
          { top: '50px',  left: '40px',   size: '65px',  pct: '-35%', color: ORANGE },
          { top: '350px', left: '60px',   size: '75px',  pct: '-45%', color: PRIMARY },
        ].map((b, i) => (
          <div
            key={i}
            style={{
              position:       'absolute',
              top:            b.top,
              // Only the side that is set (an `undefined` value makes next/og throw)
              ...('right' in b ? { right: b.right } : { left: (b as { left?: string }).left }),
              width:          b.size,
              height:         b.size,
              borderRadius:   '50%',
              background:     b.color + '22',
              border:         `2px solid ${b.color}40`,
              display:        'flex',
              alignItems:     'center',
              justifyContent: 'center',
              fontSize:       '16px',
              fontWeight:     '900',
              color:          b.color,
            }}
          >
            {b.pct}
          </div>
        ))}

        {/* Main content */}
        <div
          style={{
            display:        'flex',
            flexDirection:  'column',
            justifyContent: 'center',
            alignItems:     'center',
            flex:           1,
            padding:        '48px',
            position:       'relative',
            gap:            '28px',
          }}
        >
          {/* Top label */}
          <div
            style={{
              display:      'flex',
              alignItems:   'center',
              gap:          '10px',
              background:   PRIMARY + '30',
              border:       `2px solid ${PRIMARY}`,
              color:        '#FCA5A5',
              fontSize:     '18px',
              fontWeight:   '800',
              padding:      '8px 28px',
              borderRadius: '50px',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}
          >
            🔥 {isAr ? 'عروض حصرية' : 'Offres Exclusives'} 🔥
          </div>

          {/* Headline */}
          <div
            style={{
              fontSize:   '68px',
              fontWeight: '900',
              color:      '#FFFFFF',
              textAlign:  'center',
              lineHeight: '1.1',
              display:    'flex',
              letterSpacing: '-0.02em',
            }}
          >
            {headline}
          </div>

          {/* Sub */}
          <div
            style={{
              fontSize:  '22px',
              color:     '#94A3B8',
              textAlign: 'center',
              display:   'flex',
              maxWidth:  '800px',
            }}
          >
            {sub}
          </div>

          {/* Discount badges row */}
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            {badges.map((b, i) => (
              <div
                key={i}
                style={{
                  display:      'flex',
                  background:   i === 3 ? ORANGE : [PRIMARY, ORANGE, YELLOW][i % 3] + '25',
                  border:       `2px solid ${i === 3 ? ORANGE : [PRIMARY, ORANGE, YELLOW][i % 3]}`,
                  color:        i === 3 ? DARK : [PRIMARY, ORANGE, YELLOW][i % 3],
                  fontSize:     i === 3 ? '20px' : '26px',
                  fontWeight:   '900',
                  padding:      '8px 24px',
                  borderRadius: '12px',
                }}
              >
                {b}
              </div>
            ))}
          </div>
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
            background:     'rgba(15,23,42,0.95)',
            borderTop:      `2px solid ${PRIMARY}40`,
          }}
        >
          <div style={{ fontSize: '16px', color: '#64748B', display: 'flex' }}>
            🇲🇦 {isAr ? 'التوصيل لجميع مدن المغرب' : 'Livraison partout au Maroc'}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ fontSize: '15px', color: '#475569', display: 'flex' }}>
              💳 {isAr ? 'الدفع عند الاستلام' : 'Paiement à la livraison'}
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
      </div>
    ),
    { ...size },
  );
}
