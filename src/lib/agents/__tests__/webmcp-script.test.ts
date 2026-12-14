/**
 * WebMCP inline script — runs it in a bare VM context with a stub
 * modelContext, the way a WebMCP browser or a checker's shim would.
 */
import { describe, it, expect, vi } from 'vitest';
import vm from 'node:vm';
import { WEBMCP_INLINE_SCRIPT } from '../webmcp-script';

type Tool = { name: string; inputSchema: unknown; annotations: unknown; execute: (i: unknown) => Promise<{ content: { text: string }[]; isError?: boolean }> };

function run(opts: { where: 'document' | 'navigator' | 'none'; fetchImpl?: unknown }) {
  const tools: Tool[] = [];
  const listeners: Record<string, () => void> = {};
  const mc = { registerTool: (t: Tool) => { tools.push(t); } };
  const window: Record<string, unknown> = {
    addEventListener: (type: string, fn: () => void) => { listeners[type] = fn; },
  };
  const context = vm.createContext({
    window,
    document: { documentElement: { lang: 'fr' }, ...(opts.where === 'document' ? { modelContext: mc } : {}) },
    navigator: opts.where === 'navigator' ? { modelContext: mc } : {},
    location: { origin: 'https://remo.ma' },
    fetch: opts.fetchImpl ?? (() => Promise.reject(new Error('offline'))),
    encodeURIComponent,
    JSON, Math, Promise,
  });
  vm.runInContext(WEBMCP_INLINE_SCRIPT, context);
  return { tools, listeners, window };
}

describe('WebMCP inline script', () => {
  it('cannot close its own <script> tag', () => {
    expect(WEBMCP_INLINE_SCRIPT).not.toMatch(/<\/script/i);
  });

  it('registers search_catalog on document.modelContext, read-only', () => {
    const { tools } = run({ where: 'document' });
    expect(tools.map(t => t.name)).toEqual(['search_catalog']);
    expect(tools[0].annotations).toEqual({ readOnlyHint: true });
    expect(tools[0].inputSchema).toMatchObject({ required: ['query'] });
  });

  it('falls back to navigator.modelContext', () => {
    expect(run({ where: 'navigator' }).tools).toHaveLength(1);
  });

  it('does nothing without WebMCP and retries once on load', () => {
    const { tools, listeners } = run({ where: 'none' });
    expect(tools).toHaveLength(0);
    expect(typeof listeners['load']).toBe('function');
  });

  it('execute returns products with MAD prices from /api/search', async () => {
    const fetchImpl = vi.fn(async () => ({
      ok: true,
      json: async () => ({ products: [{ slug: 'coque-a', nameFr: 'Coque A', nameAr: 'غطاء', price: 45 }] }),
    }));
    const { tools } = run({ where: 'document', fetchImpl });
    const out = await tools[0].execute({ query: 'Galaxy A55', limit: 3 });
    expect(fetchImpl).toHaveBeenCalledWith('/api/search?q=Galaxy%20A55&locale=fr&limit=3', expect.anything());
    expect(JSON.parse(out.content[0].text)).toEqual({
      query: 'Galaxy A55',
      products: [{ name: 'Coque A', price: 45, currency: 'MAD', url: 'https://remo.ma/fr/product/coque-a' }],
    });
  });

  it('execute reports errors instead of throwing', async () => {
    const { tools } = run({ where: 'document' });
    expect((await tools[0].execute({ query: 'x' })).isError).toBe(true);
    expect((await tools[0].execute({ query: 'iPhone 15' })).isError).toBe(true);
  });
});
