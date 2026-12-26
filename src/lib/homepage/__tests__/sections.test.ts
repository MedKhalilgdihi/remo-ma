import { describe, it, expect } from 'vitest';
import { homepageSections, type HomepageSection } from '@/config/homepage.config';
import type { Category, Product } from '@/types';
import { bannerCategories } from '../banner-categories';
import { getSectionWeight } from '../sectionWeights';

const cat = (slug: string, count: number, parentId?: string): Category =>
  ({ id: slug, slug, name: { fr: slug, ar: slug }, imageUrl: '', productCount: count, parentId });
const photo = [{ images: [{ url: 'x' }] }] as unknown as Product[];

const data = {
  categories:       [cat('protection', 823), cat('audio', 25), cat('tech-gadgets', 27)],
  subcategoriesMap: { protection: [cat('b', 5), cat('a', 9), cat('empty', 0), cat('c', 3), cat('d', 1)] },
  showcaseProducts: { audio: photo, 'tech-gadgets': photo, a: photo, b: photo, c: photo },
};
type Banners = Extract<HomepageSection, { type: 'brand-banners' }>;
const banners = (extra: Partial<Banners>): Banners => ({ type: 'brand-banners', id: 'x', ...extra });

describe('departments on the home page', () => {
  it('has the #rayons section the hero, the offer box and the cart link to', () => {
    const rayons = homepageSections.find(s => s.id === 'rayons');
    expect(rayons?.type).toBe('categories');
    expect(rayons?.enabled).not.toBe(false);
  });

  it('comes after the offer and before the phone picker', () => {
    const weight = (id: string) => getSectionWeight(homepageSections.find(s => s.id === id)!);
    expect(weight('rayons').act).toBe(1);
    expect(weight('offer').weight).toBeGreaterThan(weight('rayons').weight);
    expect(weight('rayons').weight).toBeGreaterThan(weight('shop-by-phone').weight);
  });
});

describe('bannerCategories', () => {
  it('takes the departments asked for, in that order', () => {
    expect(bannerCategories(banners({ departments: ['audio', 'tech-gadgets'] }), data).map(c => c.slug)).toEqual(['audio', 'tech-gadgets']);
    expect(bannerCategories(banners({ departments: ['audio', 'gone'] }), data)).toHaveLength(1);
  });

  it('takes the next biggest sub-categories with photos', () => {
    expect(bannerCategories(banners({ categorySlug: 'protection', offset: 1 }), data).map(c => c.slug)).toEqual(['b', 'c']);
  });
});
