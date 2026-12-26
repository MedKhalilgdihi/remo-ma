/**
 * lib/brand/share-card.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Parts of the share cards drawn by next/og, in the Remo identity: the logo,
 * and the whole card of a page that only has a title (categories).
 *
 * Latin only. next/og cannot shape Arabic, so Arabic routes serve the ready
 * file public/images/partage-ar.jpg (lib/iseo/share-card.server.ts).
 * No emoji either: next/og downloads each one from a CDN while it draws, and
 * the card answers 500 when that CDN does not.
 */

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { DELIVERY_DAYS_TYPICAL, RETURN_WINDOW_DAYS, daysFr } from '@/lib/geo/facts';
import { LOGO_COLORS, LOGO_FR } from './logo-paths';

const NIGHT = '#022C22';

/** next/og reads an SVG only as an image. */
function svgUri(width: number, height: number, body: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${body}</svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

/** The « remo » logo. `onDark`: white word for a deep green ground. */
export function ShareLogo({ height, onDark = false }: { height: number; onDark?: boolean }) {
  const { width: w, height: h, tile, latin, arabic, word } = LOGO_FR;
  const src = svgUri(w, h,
    `<path fill="${LOGO_COLORS.emerald}" d="${tile}"/>` +
    `<path fill="${LOGO_COLORS.white}" d="${latin}"/>` +
    `<path fill="${LOGO_COLORS.mint}" d="${arabic}"/>` +
    `<path fill="${onDark ? LOGO_COLORS.white : LOGO_COLORS.ink}" d="${word}"/>`);
  // next/og draws a plain <img>
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" width={Math.round((height * w) / h)} height={height} />;
}

/** The logo on emerald: white tile and white word. */
function LogoOnEmerald({ height }: { height: number }) {
  const { width: w, height: h, tile, latin, arabic, word } = LOGO_FR;
  const src = svgUri(w, h,
    `<path fill="${LOGO_COLORS.white}" d="${tile}${word}"/>` +
    `<path fill="${LOGO_COLORS.emerald}" d="${latin}"/>` +
    `<path fill="#10B981" d="${arabic}"/>`);
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" width={Math.round((height * w) / h)} height={height} />;
}

/** The symbol alone: the box of its two letters inside the 100-unit tile. */
const SYMBOL_BOX = { x: 24.875, y: 17.17, w: 50.25, h: 65.66 } as const;

function Symbol({ height }: { height: number }) {
  const { x, y, w, h } = SYMBOL_BOX;
  const src = svgUri(w, h,
    `<g transform="translate(-${x} -${y})">` +
    `<path fill="${LOGO_COLORS.white}" d="${LOGO_FR.latin}"/>` +
    `<path fill="${LOGO_COLORS.mint}" d="${LOGO_FR.arabic}"/></g>`);
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" width={Math.round((height * w) / h)} height={height} />;
}

async function brandFonts() {
  const read = (weight: 500 | 700) =>
    readFile(path.join(process.cwd(), 'public', 'fonts', `ReadexPro-${weight}-latin.ttf`))
      .then(data => ({ name: 'Readex Pro', data, weight, style: 'normal' as const }));
  try {
    return await Promise.all([read(500), read(700)]);
  } catch {
    return undefined; // started from another folder: next/og's own font
  }
}

/** The promises printed on public/images/partage-fr.jpg, from the same facts. */
const PROMISES = [
  `Livraison en ${DELIVERY_DAYS_TYPICAL.min} à ${daysFr(DELIVERY_DAYS_TYPICAL.max)}`,
  'Paiement à la livraison',
  `Retour gratuit sous ${daysFr(RETURN_WINDOW_DAYS)}`,
];

/** 1200 × 630 card: logo, title, the three promises of the store. */
export async function titleShareCard(title: string): Promise<ImageResponse> {
  const fonts = await brandFonts();
  const fontSize = title.length > 34 ? 60 : title.length > 20 ? 72 : 88;
  return new ImageResponse(
    (
      <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%', background: LOGO_COLORS.emerald, color: '#FFFFFF', fontFamily: 'Readex Pro' }}>
        <div style={{ display: 'flex', flex: 1, justifyContent: 'space-between', padding: '60px 76px 0 72px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', width: '720px' }}>
            <LogoOnEmerald height={80} />
            <div style={{ display: 'flex', flex: 1, alignItems: 'center', fontSize: `${fontSize}px`, fontWeight: 700, lineHeight: 1.18 }}>
              {title}
            </div>
          </div>
          <Symbol height={366} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '112px', padding: '0 72px', background: NIGHT, fontSize: '28px', fontWeight: 500 }}>
          {PROMISES.map(promise => <div key={promise} style={{ display: 'flex' }}>{promise}</div>)}
        </div>
      </div>
    ),
    { width: 1200, height: 630, ...(fonts ? { fonts } : {}) },
  );
}
