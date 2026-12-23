/**
 * Dynamic OG Image for Buying Guide Pages
 * Route: /[locale]/guide/[slug]/opengraph-image
 *
 * Article-style card: expert byline, reading time, category chip, gradient bg.
 * 1200 × 630 — Facebook, WhatsApp, LinkedIn, Telegram, iMessage.
 */

import { ImageResponse } from 'next/og';
import { storeShareCard } from '@/lib/iseo/share-card.server';
import { getGuide } from '@/lib/eeat/guides';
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

  const guide  = getGuide(slug);
  const expert = guide ? getExpert(guide.authorId) : undefined;

  const PRIMARY  = '#047857'; // brand emerald
  const DARK     = '#0F172A';
  const PURPLE   = '#7C3AED';

  const title  = guide
    ? (isAr ? guide.title.ar   : guide.title.fr)
    : (isAr ? 'دليل الشراء'    : "Guide d'achat");

  const subtitle = guide
    ? (isAr ? guide.subtitle.ar : guide.subtitle.fr)
    : '';

  const authorName = expert
    ? (isAr ? expert.nameAr : expert.nameFr)
    : 'Experts Remo.ma';

  const authorTitle = expert
    ? (isAr ? expert.titleAr : expert.titleFr)
    : '';

  const readingTime = guide?.readingTime ?? 5;
  const category    = guide?.category ?? 'guide';

  const categoryLabel = isAr
    ? { smartphones: 'الهواتف الذكية', laptops: 'الحواسيب', audio: 'الصوتيات' }[category] ?? category
    : { smartphones: 'Smartphones', laptops: 'Laptops', audio: 'Audio' }[category] ?? category;

  return new ImageResponse(
    (
      <div
        style={{
          display:    'flex',
          width:      '1200px',
          height:     '630px',
          background: `linear-gradient(135deg, ${DARK} 0%, #1e293b 60%, #0f172a 100%)`,
          fontFamily: 'system-ui, -apple-system, sans-serif',
          direction:  isAr ? 'rtl' : 'ltr',
          overflow:   'hidden',
          position:   'relative',
        }}
      >
        {/* Background decorative circles */}
        <div style={{ position: 'absolute', top: '-80px', right: '-80px', width: '400px', height: '400px', background: `radial-gradient(circle, ${PURPLE}25, transparent 70%)`, borderRadius: '50%', display: 'flex' }} />
        <div style={{ position: 'absolute', bottom: '-120px', left: '-60px', width: '350px', height: '350px', background: `radial-gradient(circle, ${PRIMARY}20, transparent 70%)`, borderRadius: '50%', display: 'flex' }} />

        {/* Left accent bar */}
        <div style={{ position: 'absolute', left: '0', top: '0', width: '6px', height: '100%', background: `linear-gradient(to bottom, ${PRIMARY}, ${PURPLE})`, display: 'flex' }} />

        {/* Content */}
        <div
          style={{
            display:       'flex',
            flexDirection: 'column',
            justifyContent:'space-between',
            padding:       '52px 64px 52px 72px',
            flex:          1,
          }}
        >
          {/* Top: Category chip + reading time */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                display:      'flex',
                background:   PURPLE + '30',
                border:       `1.5px solid ${PURPLE}60`,
                color:        '#A78BFA',
                fontSize:     '15px',
                fontWeight:   '700',
                padding:      '6px 18px',
                borderRadius: '50px',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
              }}
            >
              {categoryLabel}
            </div>
            <div
              style={{
                display:    'flex',
                alignItems: 'center',
                gap:        '6px',
                color:      '#94A3B8',
                fontSize:   '14px',
                fontWeight: '500',
              }}
            >
              📖 {readingTime} {isAr ? 'دقائق للقراءة' : 'min de lecture'}
            </div>
            <div
              style={{
                display:      'flex',
                background:   PRIMARY + '25',
                border:       `1.5px solid ${PRIMARY}50`,
                color:        '#FCA5A5',
                fontSize:     '13px',
                fontWeight:   '700',
                padding:      '5px 14px',
                borderRadius: '50px',
              }}
            >
              {isAr ? 'دليل الشراء' : "Guide d'achat"}
            </div>
          </div>

          {/* Middle: Title */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', flex: 1, justifyContent: 'center', padding: '20px 0' }}>
            <div
              style={{
                fontSize:   title.length > 60 ? '34px' : title.length > 40 ? '40px' : '46px',
                fontWeight: '900',
                color:      '#F1F5F9',
                lineHeight: '1.2',
                display:    'flex',
                maxWidth:   '900px',
              }}
            >
              {title.length > 90 ? title.slice(0, 87) + '…' : title}
            </div>
            {subtitle && (
              <div
                style={{
                  fontSize:  '20px',
                  color:     '#94A3B8',
                  lineHeight:'1.4',
                  display:   'flex',
                  maxWidth:  '820px',
                }}
              >
                {subtitle.length > 100 ? subtitle.slice(0, 97) + '…' : subtitle}
              </div>
            )}
          </div>

          {/* Bottom: Author + Remo branding */}
          <div
            style={{
              display:        'flex',
              alignItems:     'center',
              justifyContent: 'space-between',
              borderTop:      '1px solid #334155',
              paddingTop:     '20px',
            }}
          >
            {/* Author */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                style={{
                  display:        'flex',
                  width:          '44px',
                  height:         '44px',
                  borderRadius:   '50%',
                  background:     `linear-gradient(135deg, ${PRIMARY}, ${PURPLE})`,
                  alignItems:     'center',
                  justifyContent: 'center',
                  fontSize:       '20px',
                  fontWeight:     '800',
                  color:          'white',
                  flexShrink:     0,
                }}
              >
                {authorName[0] ?? 'R'}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <div style={{ fontSize: '16px', fontWeight: '700', color: '#E2E8F0', display: 'flex' }}>
                  {authorName}
                </div>
                {authorTitle && (
                  <div style={{ fontSize: '13px', color: '#64748B', display: 'flex' }}>
                    {authorTitle}
                  </div>
                )}
              </div>
            </div>

            {/* Remo.ma brand */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ fontSize: '13px', color: '#475569', display: 'flex' }}>
                🇲🇦 {isAr ? 'المغرب' : 'Maroc'}
              </div>
              <div
                style={{
                  fontSize:      '30px',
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
      </div>
    ),
    { ...size },
  );
}
