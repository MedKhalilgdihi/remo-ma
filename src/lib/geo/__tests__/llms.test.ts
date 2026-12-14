import { describe, it, expect, vi } from 'vitest';
import type { Product, Category } from '@/types';

const products: Product[] = [
  {
    id: '1', slug: 'coque-iphone-16e-maroc-2',
    name: { fr: 'Coque Silicone Souple Noir pour iPhone 16e', ar: 'غطاء سيليكون لآيفون 16e' },
    description: { fr: '', ar: '' }, price: 99, currency: 'MAD',
    images: [{ id: 'i', url: 'https://api.remo.ma/x.webp', position: 0 }],
    categoryId: 'c', sku: 'S1', stock: 3, status: 'active',
  } as Product,
];
const categories: Category[] = [
  { id: 'c', slug: 'coques-iphone', name: { fr: 'Coques iPhone', ar: 'أغطية آيفون' }, imageUrl: '', productCount: 82 },
];

vi.mock('@/lib/woocommerce.server', () => ({
  getBestSellers: vi.fn(async () => products),
  getCategories:  vi.fn(async () => categories),
  getProducts:    vi.fn(async () => products),
}));

const { buildLlmsTxt, buildHomeMarkdown, buildAgentsMd } = await import('../llms');

/** llmstxt.org: H1, blockquote, free text without headings, then H2 sections of link lists. */
function checkLlmsTxt(txt: string) {
  const lines = txt.split('\n');
  expect(lines[0]).toMatch(/^# \S/);
  const firstH2 = lines.findIndex(l => l.startsWith('## '));
  expect(firstH2).toBeGreaterThan(0);
  expect(lines.slice(1, firstH2).some(l => l.startsWith('> '))).toBe(true);
  expect(lines.filter(l => /^#{1}\s/.test(l))).toHaveLength(1);
  expect(lines.some(l => /^#{3,}\s/.test(l))).toBe(false);

  let section = '';
  for (const line of lines.slice(firstH2)) {
    if (line.startsWith('## ')) { section = line; continue; }
    if (!line.trim()) continue;
    expect(line, `${section}: "${line}"`).toMatch(/^- \[[^\]]+\]\(https?:\/\/[^)\s]+\)(: .+)?$/);
  }
  const h2 = lines.filter(l => l.startsWith('## '));
  if (h2.includes('## Optional')) expect(h2[h2.length - 1]).toBe('## Optional');
}

describe('llms.txt', () => {
  it('is well-formed (llmstxt.org)', async () => {
    checkLlmsTxt(await buildLlmsTxt());
  });

  it('keeps the facts, prices and agent resources', async () => {
    const txt = await buildLlmsTxt();
    expect(txt).toContain('Paiement à la livraison');
    expect(txt).toContain('99 MAD');
    expect(txt).toContain('https://remo.ma/agents.md');
    expect(txt).toContain('https://remo.ma/.well-known/mcp/server-card.json');
    expect(txt).not.toMatch(/ni MCP|ni WebMCP/);
    // Contact page (not the old About anchor), in both languages
    expect(txt).toContain('https://remo.ma/fr/contact');
    expect(txt).toContain('https://remo.ma/ar/contact');
    expect(txt).not.toContain('a-propos#contact');
  });
});

describe('agents.md', () => {
  it('describes the read-only MCP server and no ordering API', async () => {
    const md = await buildAgentsMd();
    expect(md).toContain('https://remo.ma/api/mcp');
    expect(md).toContain("pas d'API de commande");
  });
});

describe('homepage Markdown', () => {
  it('lists products with MAD prices in French', async () => {
    const md = await buildHomeMarkdown('fr');
    expect(md.startsWith('# Remo.ma')).toBe(true);
    expect(md).toContain('[Coque Silicone Souple Noir pour iPhone 16e](https://remo.ma/fr/product/coque-iphone-16e-maroc-2): 99 MAD, en stock');
    expect(md).toContain('[Coques iPhone](https://remo.ma/fr/category/coques-iphone)');
  });

  it('is written in Arabic for /ar', async () => {
    const md = await buildHomeMarkdown('ar');
    expect(md).toContain('ريمو.ما');
    expect(md).toContain('[غطاء سيليكون لآيفون 16e](https://remo.ma/ar/product/coque-iphone-16e-maroc-2): 99 درهم، متوفر');
  });
});
