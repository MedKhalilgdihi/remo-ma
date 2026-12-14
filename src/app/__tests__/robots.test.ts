import { describe, it, expect } from 'vitest';
// Next's own serializer, the one that turns robots.ts into /robots.txt
import { resolveRobots } from 'next/dist/build/webpack/loaders/metadata/resolve-route-data';
import robots from '../robots';

const txt = resolveRobots(robots());
const lines = txt.split('\n');

describe('robots.txt', () => {
  it('declares Content Signals in every group, right under its User-Agent lines', () => {
    const signals = lines
      .map((line, i) => ({ line, prev: lines[i - 1] ?? '' }))
      .filter(({ line }) => line.startsWith('Content-Signal:'));

    expect(signals).toHaveLength(3);
    for (const { line, prev } of signals) {
      expect(line).toBe('Content-Signal: search=yes, ai-input=yes, ai-train=yes');
      expect(prev.startsWith('User-Agent: ')).toBe(true);
    }
  });

  it('keeps one User-Agent per line and the allow / disallow rules', () => {
    expect(lines).toContain('User-Agent: *');
    expect(lines).toContain('User-Agent: GPTBot');
    expect(lines).toContain('User-Agent: Amazonbot');
    expect(lines.filter(l => l === 'Allow: /')).toHaveLength(3);
    expect(lines).toContain('Disallow: /api/');
    expect(lines.some(l => l.includes('\\n'))).toBe(false);
  });

  it('lists both sitemaps', () => {
    expect(lines).toContain('Sitemap: https://remo.ma/sitemap.xml');
    expect(lines).toContain('Sitemap: https://remo.ma/image-sitemap.xml');
  });
});
