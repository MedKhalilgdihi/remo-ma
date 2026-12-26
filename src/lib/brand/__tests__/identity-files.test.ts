import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import manifest from '@/app/manifest';
import { SITE_LOGO, SITE_URL } from '@/lib/seo/schemas';

const publicFile = (url: string) => path.join(process.cwd(), 'public', url.replace(SITE_URL, ''));

/** remo.ma/logo.png was declared to Google and answered 404 until Dec 2026. */
describe('identity files', () => {
  it('serves the logo declared in the structured data', () => {
    expect(existsSync(publicFile(SITE_LOGO))).toBe(true);
  });

  it('serves every icon of the web manifest', () => {
    for (const icon of manifest().icons ?? []) expect(existsSync(publicFile(icon.src))).toBe(true);
  });

  it('ships the fonts of the drawn share cards', () => {
    for (const weight of [500, 700]) {
      const font = readFileSync(publicFile(`/fonts/ReadexPro-${weight}-latin.ttf`));
      expect(font.readUInt32BE(0)).toBe(0x00010000);
    }
  });
});
