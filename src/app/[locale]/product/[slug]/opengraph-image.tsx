/**
 * Dynamic OG Image for Product Pages
 * Route: /[locale]/product/[slug]/opengraph-image
 *
 * Generates a 1200x630 branded product card featuring:
 * - Product image (left side)
 * - Product name, brand, price (right side)
 * - Remo.ma branding + Moroccan flag accent
 *
 * Used by: Facebook, Twitter, WhatsApp, LinkedIn, iMessage, Telegram
 *
 * Next.js docs: https://nextjs.org/docs/app/api-reference/file-conventions/opengraph-image
 */

import { ImageResponse } from 'next/og';
import { storeShareCard } from '@/lib/iseo/share-card.server';
import { getProduct } from '@/lib/woocommerce.server';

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
export const size = { width: 1200, height: 630 };
export const alt = 'Remo.ma Product';

type Props = { params: Promise<{ locale: string; slug: string }> };

export default async function Image({ params }: Props) {
  const { locale, slug } = await params;
  const isAr = locale === 'ar';
  if (isAr) return storeShareCard(locale); // next/og cannot draw Arabic

  const product = await getProduct(slug).catch(() => null);

  // ---- Colours & design tokens --------------------------------------------
  const PRIMARY  = '#047857';   // Remo.ma brand emerald
  const BG       = '#FFFFFF';
  const DARK     = '#0F172A';
  const GRAY     = '#64748B';
  const LIGHT    = '#F8FAFC';

  const name  = product
    ? (isAr ? product.name.ar : product.name.fr)
    : 'Produit Remo.ma';

  const price = product
    ? `${product.price.toLocaleString('fr-MA')} MAD`
    : '';

  const brand = product?.brand ?? '';

  const imageUrl = product?.images?.[0]?.url ?? null;

  return new ImageResponse(
    (
      <div
        style={{
          display:         'flex',
          width:           '1200px',
          height:          '630px',
          background:      BG,
          fontFamily:      'system-ui, -apple-system, sans-serif',
          direction:       isAr ? 'rtl' : 'ltr',
          overflow:        'hidden',
        }}
      >
        {/* Left: Product image panel */}
        <div
          style={{
            display:         'flex',
            alignItems:      'center',
            justifyContent:  'center',
            width:           '520px',
            height:          '630px',
            background:      LIGHT,
            flexShrink:      0,
            position:        'relative',
          }}
        >
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt={name}
              style={{
                width:     '420px',
                height:    '420px',
                objectFit: 'contain',
              }}
            />
          ) : (
            <div
              style={{
                display:        'flex',
                alignItems:     'center',
                justifyContent: 'center',
                width:          '180px',
                height:         '180px',
                background:     PRIMARY + '20',
                borderRadius:   '24px',
                fontSize:       '80px',
              }}
            >
              🛍️
            </div>
          )}

          {/* Price badge overlay */}
          {price && (
            <div
              style={{
                position:     'absolute',
                bottom:       '28px',
                // Only the side that applies: an `undefined` style value
                // makes next/og throw ("reading 'trim'"), and the whole
                // image answered 500 for every product (Dec 2026).
                ...(isAr ? { right: '28px' } : { left: '28px' }),
                background:   PRIMARY,
                color:        'white',
                fontSize:     '28px',
                fontWeight:   '800',
                padding:      '10px 22px',
                borderRadius: '50px',
                display:      'flex',
              }}
            >
              {price}
            </div>
          )}
        </div>

        {/* Right: Product info */}
        <div
          style={{
            display:        'flex',
            flexDirection:  'column',
            justifyContent: 'space-between',
            flex:           1,
            padding:        '52px 48px',
            background:     BG,
          }}
        >
          {/* Top: Brand tag */}
          {brand && (
            <div
              style={{
                display:      'flex',
                alignItems:   'center',
                gap:          '10px',
              }}
            >
              <div
                style={{
                  background:   PRIMARY + '15',
                  color:        PRIMARY,
                  fontSize:     '18px',
                  fontWeight:   '700',
                  padding:      '6px 18px',
                  borderRadius: '50px',
                  display:      'flex',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                }}
              >
                {brand}
              </div>
            </div>
          )}

          {/* Middle: Product name */}
          <div
            style={{
              display:    'flex',
              flex:       1,
              alignItems: 'center',
              padding:    '24px 0',
            }}
          >
            <div
              style={{
                fontSize:   name.length > 50 ? '30px' : name.length > 35 ? '36px' : '42px',
                fontWeight: '800',
                color:      DARK,
                lineHeight: '1.15',
                display:    'flex',
              }}
            >
              {name.length > 80 ? name.slice(0, 77) + '…' : name}
            </div>
          </div>

          {/* Bottom: Trust signals + site */}
          <div
            style={{
              display:       'flex',
              flexDirection: 'column',
              gap:           '16px',
            }}
          >
            {/* Delivery signals */}
            <div
              style={{
                display: 'flex',
                gap:     '20px',
              }}
            >
              {[
                isAr ? '🚚 توصيل للمغرب' : '🚚 Livraison Maroc',
                isAr ? '💳 الدفع عند الاستلام' : '💳 Paiement à la livraison',
              ].map(signal => (
                <div
                  key={signal}
                  style={{
                    display:      'flex',
                    alignItems:   'center',
                    gap:          '6px',
                    fontSize:     '16px',
                    color:        GRAY,
                    fontWeight:   '500',
                  }}
                >
                  {signal}
                </div>
              ))}
            </div>

            {/* Remo.ma branding bar */}
            <div
              style={{
                display:         'flex',
                alignItems:      'center',
                justifyContent:  'space-between',
                borderTop:       `2px solid ${LIGHT}`,
                paddingTop:      '16px',
              }}
            >
              <div
                style={{
                  fontSize:   '28px',
                  fontWeight: '900',
                  color:      PRIMARY,
                  display:    'flex',
                  letterSpacing: '-0.02em',
                }}
              >
                Remo.ma
              </div>
              <div
                style={{
                  fontSize: '16px',
                  color:    GRAY,
                  display:  'flex',
                }}
              >
                🇲🇦 {isAr ? 'المغرب' : 'Maroc'}
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
