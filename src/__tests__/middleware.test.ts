import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import middleware from '../middleware';

function run(path: string) {
  return middleware(new NextRequest(new URL(path, 'https://remo.ma'), {
    headers: { accept: 'text/html' },
  }));
}

describe('middleware — hreflang and redirects seen by Googlebot', () => {
  it('sends no hreflang Link header: x-default would be a URL that redirects', () => {
    for (const path of ['/fr/product/coque-samsung-galaxy-a05s-maroc', '/ar/compatibilite/fairphone-5', '/fr/livraison']) {
      const link = run(path).headers.get('link') ?? '';
      expect(link).not.toContain('hreflang');
    }
  });

  it('still sends a page without a language to /fr in one permanent hop', () => {
    const res = run('/compatibilite/fairphone-5');
    expect(res.status).toBe(308);
    expect(new URL(res.headers.get('location')!, 'https://remo.ma').pathname).toBe('/fr/compatibilite/fairphone-5');
  });

  it('keeps the homepage Link header for agents', () => {
    expect(run('/fr').headers.get('link')).toContain('/llms.txt');
  });
});

describe('middleware — who may keep a copy of a page', () => {
  it('lets browsers show it again on "back", and no CDN store it', () => {
    const cc = run('/fr/product/coque-samsung-galaxy-a05s-maroc').headers.get('cache-control') ?? '';
    expect(cc).toContain('private');
    expect(cc).not.toContain('no-store');
  });
});
