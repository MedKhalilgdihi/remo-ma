import { describe, expect, it } from 'vitest';
import { BRAND_LOGOS, brandLogoImage, brandLogosSvg, brandLogoSize, type BrandLogoId } from '../brand-logos';
import { phoneCategoryLabel } from '../phone-brands';
import type { Category } from '@/types';

const cat = (slug: string): Category => ({
  id: slug, slug, name: { fr: slug, ar: slug }, imageUrl: '', productCount: 1,
});
const logo = (slug: string) => phoneCategoryLabel(cat(slug), 'fr').logo;

describe('brand logos ("Choisissez votre téléphone" tiles)', () => {
  it('gives each phone brand category its logo', () => {
    expect(logo('coques-iphone')).toBe('apple');
    expect(logo('coques-samsung')).toBe('samsung');
    expect(logo('pochette-samsung')).toBe('samsung');
    expect(logo('pochette-xiaomi')).toBe('xiaomi');
    expect(logo('pochette-redmi')).toBe('xiaomi');
    expect(logo('pochette-honor')).toBe('honor');
    expect(logo('pochette-oppo')).toBe('oppo');
    expect(logo('pochette-motorola')).toBe('motorola');
    expect(logo('pochette-realme')).toBe('realme');
    expect(logo('pochette-oneplus')).toBe('oneplus');
    expect(logo('pochette-huawei')).toBe('huawei');
  });

  it('gives no logo to categories without a brand logo (they keep the photo)', () => {
    expect(logo('coques-tablette')).toBeNull();
    expect(logo('pochette-tecno')).toBeNull();
    expect(logo('gaming')).toBeNull();
  });

  it('sizes every logo inside the 48 × 28 px box, with a similar visual weight', () => {
    for (const [id, shape] of Object.entries(BRAND_LOGOS)) {
      const box = shape.viewBox.split(' ').map(Number);
      expect(box, id).toHaveLength(4);
      expect(box.every(Number.isFinite), id).toBe(true);
      expect(shape.d.length, id).toBeGreaterThan(100);

      const { width, height } = brandLogoSize(shape.viewBox, {
        maxWidth: 48, maxHeight: 28, area: 600, weight: shape.weight,
      });
      expect(width, id).toBeLessThanOrEqual(48);
      expect(height, id).toBeLessThanOrEqual(28);
      // Wide wordmarks are capped by the width, so they get less area — but not too little.
      expect(width * height, id).toBeGreaterThanOrEqual(340);
      expect(width * height, id).toBeLessThanOrEqual(620);
    }
  });

  it('keeps a wordmark wide and low, a mark square', () => {
    expect(brandLogoSize(BRAND_LOGOS.samsung.viewBox, { maxWidth: 48, maxHeight: 28, area: 600 }))
      .toEqual({ width: 48, height: 7.5 });
    expect(brandLogoSize(BRAND_LOGOS.motorola.viewBox, { maxWidth: 48, maxHeight: 28, area: 600 }))
      .toEqual({ width: 24.5, height: 24.5 });
  });

  it('puts every logo in /marques.svg, where the tiles point', () => {
    const svg = brandLogosSvg();
    const ids = Object.keys(BRAND_LOGOS) as BrandLogoId[];
    expect(svg.match(/<symbol /g)).toHaveLength(ids.length);
    for (const id of ids) {
      expect(svg).toContain(`<symbol id="${id}" viewBox="${BRAND_LOGOS[id].viewBox}">`);
      expect(brandLogoImage(id).src).toMatch(new RegExp(`^/marques\\.svg\\?v=\\d+#${id}$`));
    }
  });
});
