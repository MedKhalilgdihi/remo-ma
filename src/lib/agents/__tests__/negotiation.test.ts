import { describe, it, expect } from 'vitest';
import { markdownTwinPath, prefersMarkdown, homepageLinkHeader } from '../negotiation';

describe('markdownTwinPath', () => {
  it('maps the homepage in both languages', () => {
    expect(markdownTwinPath('/')).toBe('/md/fr/page/home.md');
    expect(markdownTwinPath('/fr')).toBe('/md/fr/page/home.md');
    expect(markdownTwinPath('/ar/')).toBe('/md/ar/page/home.md');
  });

  it('maps product, guide and comparison pages', () => {
    expect(markdownTwinPath('/fr/product/coque-iphone-16e-maroc-2')).toBe('/md/fr/product/coque-iphone-16e-maroc-2.md');
    expect(markdownTwinPath('/ar/guide/choisir-coque')).toBe('/md/ar/guide/choisir-coque.md');
    expect(markdownTwinPath('/fr/comparer/a-vs-b')).toBe('/md/fr/comparer/a-vs-b.md');
  });

  it('maps category pages, page number included', () => {
    expect(markdownTwinPath('/fr/category/coques-iphone')).toBe('/md/fr/category/coques-iphone.md');
    expect(markdownTwinPath('/ar/category/coques-iphone', '?page=3')).toBe('/md/ar/category/coques-iphone.md?page=3');
    expect(markdownTwinPath('/fr/category/coques-iphone', '?page=1&utm_source=chatgpt.com')).toBe('/md/fr/category/coques-iphone.md');
    expect(markdownTwinPath('/fr/category/coques-iphone', '?page=abc')).toBe('/md/fr/category/coques-iphone.md');
  });

  it('keeps a sorted or filtered category as HTML', () => {
    expect(markdownTwinPath('/fr/category/coques-iphone', '?modele=iphone-15')).toBeNull();
    expect(markdownTwinPath('/fr/category/coques-iphone', '?page=2&sort=price_asc')).toBeNull();
  });

  it('leaves every other page as HTML', () => {
    expect(markdownTwinPath('/fr/checkout')).toBeNull();
    expect(markdownTwinPath('/en')).toBeNull();
    expect(markdownTwinPath('/fr/product/a/b')).toBeNull();
  });
});

describe('prefersMarkdown', () => {
  it('serves Markdown when an agent asks for it', () => {
    expect(prefersMarkdown('text/markdown')).toBe(true);
    expect(prefersMarkdown('text/markdown, text/html;q=0.9, */*;q=0.8')).toBe(true);
    expect(prefersMarkdown('text/html;q=0.5, text/markdown')).toBe(true);
    expect(prefersMarkdown('text/markdown, text/html')).toBe(true);
  });

  it('keeps HTML for browsers and generic clients', () => {
    expect(prefersMarkdown(null)).toBe(false);
    expect(prefersMarkdown('*/*')).toBe(false);
    expect(prefersMarkdown('text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8')).toBe(false);
    expect(prefersMarkdown('text/html, text/markdown;q=0.5')).toBe(false);
    expect(prefersMarkdown('text/markdown;q=0')).toBe(false);
  });
});

describe('homepageLinkHeader', () => {
  it('points agents to llms.txt, the Markdown twin and the MCP server card', () => {
    const header = homepageLinkHeader('ar');
    expect(header).toContain('<https://remo.ma/llms.txt>; rel="describedby"');
    expect(header).toContain('<https://remo.ma/md/ar/page/home.md>; rel="alternate"; type="text/markdown"');
    expect(header).toContain('<https://remo.ma/.well-known/mcp/server-card.json>; rel="service-desc"');
  });
});
