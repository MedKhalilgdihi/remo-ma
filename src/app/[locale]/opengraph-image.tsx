/**
 * Dynamic OG Image for Homepage
 * Route: /[locale]/opengraph-image
 *
 * Premium brand card: Remo.ma identity + category pills + Morocco trust signals.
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
  const DARK    = '#0F172A';
  const BLUE    = '#2563EB';

  const tagline = isAr
    ? 'متجرك الإلكتروني المغربي الموثوق'
    : 'Smartphones, coques & accessoires tech au Maroc';

  const sub = isAr
    ? 'إلكترونيات · أجهزة منزلية · أزياء · والمزيد'
    : 'Coques · Chargeurs · Écouteurs · Smartphones';

  const cats = isAr
    ? ['📱 الهواتف', '💻 الحواسيب', '🎧 الصوتيات', '🏠 المنزل', '⌚ الساعات']
    : ['📱 Smartphones', '💻 Laptops', '🎧 Audio', '🏠 Maison', '⌚ Montres'];

  const trust = isAr
    ? ['🚚 توصيل سريع', '💳 الدفع عند الاستلام', '🔒 دفع آمن', '↩️ إرجاع مجاني']
    : ['🚚 Livraison rapide', '💳 Paiement à la livraison', '🔒 Paiement sécurisé', '↩️ Retour gratuit'];

  return new ImageResponse(
    (
      <div
        style={{
          display:    'flex',
          width:      '1200px',
          height:     '630px',
          background: `linear-gradient(145deg, ${DARK} 0%, #0d1a2e 100%)`,
          fontFamily: 'system-ui, -apple-system, sans-serif',
          direction:  isAr ? 'rtl' : 'ltr',
          overflow:   'hidden',
          position:   'relative',
        }}
      >
        {/* Background glow */}
        <div style={{ position: 'absolute', top: '-150px', right: '100px', width: '600px', height: '600px', background: `radial-gradient(circle, ${PRIMARY}20, transparent 65%)`, display: 'flex' }} />
        <div style={{ position: 'absolute', bottom: '-100px', left: '50px', width: '400px', height: '400px', background: `radial-gradient(circle, ${BLUE}18, transparent 65%)`, display: 'flex' }} />

        {/* Top accent bar */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: `linear-gradient(90deg, ${PRIMARY}, #F97316, ${PRIMARY})`, display: 'flex' }} />

        {/* Content */}
        <div
          style={{
            display:        'flex',
            flexDirection:  'column',
            justifyContent: 'space-between',
            flex:           1,
            padding:        '56px 64px 40px',
          }}
        >
          {/* Logo area */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                fontSize:      '52px',
                fontWeight:    '900',
                color:         PRIMARY,
                letterSpacing: '-0.03em',
                display:       'flex',
              }}
            >
              Remo.ma
            </div>
            <div
              style={{
                display:      'flex',
                background:   '#1E293B',
                border:       '1px solid #334155',
                color:        '#94A3B8',
                fontSize:     '15px',
                fontWeight:   '600',
                padding:      '6px 16px',
                borderRadius: '50px',
              }}
            >
              🇲🇦 {isAr ? 'المغرب' : 'Maroc'}
            </div>
          </div>

          {/* Center: Main headline */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div
              style={{
                fontSize:   '54px',
                fontWeight: '900',
                color:      '#F8FAFC',
                lineHeight: '1.15',
                display:    'flex',
                maxWidth:   '820px',
              }}
            >
              {tagline}
            </div>
            <div
              style={{
                fontSize: '22px',
                color:    '#64748B',
                display:  'flex',
              }}
            >
              {sub}
            </div>
          </div>

          {/* Category pills */}
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'nowrap' }}>
            {cats.map((c, i) => (
              <div
                key={i}
                style={{
                  display:      'flex',
                  background:   '#1E293B',
                  border:       '1px solid #334155',
                  color:        '#CBD5E1',
                  fontSize:     '16px',
                  fontWeight:   '600',
                  padding:      '8px 20px',
                  borderRadius: '50px',
                  whiteSpace:   'nowrap',
                }}
              >
                {c}
              </div>
            ))}
          </div>

          {/* Trust bar */}
          <div
            style={{
              display:       'flex',
              gap:           '24px',
              borderTop:     '1px solid #1E293B',
              paddingTop:    '16px',
              marginTop:     '4px',
            }}
          >
            {trust.map((t, i) => (
              <div
                key={i}
                style={{
                  display:    'flex',
                  alignItems: 'center',
                  gap:        '6px',
                  fontSize:   '15px',
                  color:      '#475569',
                  fontWeight: '500',
                  whiteSpace: 'nowrap',
                }}
              >
                {t}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
