import { describe, expect, it } from 'vitest';
import { shareMetadata } from '../share-metadata';

describe('shareMetadata', () => {
  it('gives a shared page its own title and the card of the shop in its language', () => {
    const { openGraph } = shareMetadata({ locale: 'ar', path: '/contact', title: 'اتصل بنا', description: 'نص' });
    expect(openGraph).toMatchObject({
      title: 'اتصل بنا', locale: 'ar_MA', url: 'https://remo.ma/ar/contact',
      images: [{ url: 'https://remo.ma/ar/opengraph-image', width: 1200, height: 630 }],
    });
  });

  it('leaves the image to Next.js when the page draws its own', () => {
    const { openGraph } = shareMetadata({ locale: 'fr', path: '/deals', title: 'Promos', description: 'x', image: 'own' });
    expect(openGraph).not.toHaveProperty('images');
  });

  it('never writes a page address for a personal link (review request)', () => {
    expect(shareMetadata({ locale: 'fr', title: 'Avis', description: 'x' }).openGraph).not.toHaveProperty('url');
  });
});
