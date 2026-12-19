import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LOCALE_ROUTE_SEGMENTS, isLocalizedRoute } from '../routes';

describe('LOCALE_ROUTE_SEGMENTS', () => {
  it('lists exactly the page folders of app/[locale]', () => {
    const dir = join(process.cwd(), 'src', 'app', '[locale]');
    const folders = readdirSync(dir, { withFileTypes: true })
      .filter(entry => entry.isDirectory())
      .map(entry => entry.name)
      .sort();
    expect([...LOCALE_ROUTE_SEGMENTS].sort()).toEqual(folders);
  });
});

describe('isLocalizedRoute', () => {
  it('keeps the home page and paths that already have a language', () => {
    expect(isLocalizedRoute('/')).toBe(true);
    expect(isLocalizedRoute('/fr')).toBe(true);
    expect(isLocalizedRoute('/ar/contact')).toBe(true);
    expect(isLocalizedRoute('/fr/page-qui-n-existe-pas')).toBe(true);
  });

  it('keeps existing pages without a language, so they still redirect to /fr', () => {
    expect(isLocalizedRoute('/livraison')).toBe(true);
    expect(isLocalizedRoute('/livraison/casablanca')).toBe(true);
    expect(isLocalizedRoute('/compatibilite/iphone-15')).toBe(true);
    expect(isLocalizedRoute('/a-propos')).toBe(true);
  });

  it('lets unknown paths answer 404 without a redirect', () => {
    expect(isLocalizedRoute('/page-qui-n-existe-pas')).toBe(false);
    expect(isLocalizedRoute('/wp-admin')).toBe(false);
    expect(isLocalizedRoute('/xmlrpc')).toBe(false);
    expect(isLocalizedRoute('/FR/livraison')).toBe(false);
    expect(isLocalizedRoute('/livraisons')).toBe(false);
  });
});
