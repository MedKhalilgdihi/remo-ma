import { describe, it, expect, vi } from 'vitest';
import { handleMcpMessage, buildServerCard, MCP_TOOLS, type McpDeps } from '../mcp-server';
import type { Product } from '@/types';

function product(over: Partial<Product> = {}): Product {
  return {
    id: '1',
    slug: 'coque-iphone-16e-maroc-2',
    name: { fr: 'Coque Silicone Souple Noir pour iPhone 16e', ar: 'غطاء سيليكون لآيفون 16e' },
    description: { fr: '<p>Coque souple.</p>', ar: '<p>غطاء.</p>' },
    price: 99,
    currency: 'MAD',
    images: [{ id: 'i', url: 'https://api.remo.ma/x.webp', position: 0 }],
    categoryId: 'c',
    sku: 'SKU1',
    stock: 5,
    status: 'active',
    ...over,
  } as Product;
}

function deps(over: Partial<McpDeps> = {}): McpDeps {
  return {
    searchProducts: vi.fn(async () => [product(), product({ slug: 'draft', status: 'inactive' })]),
    getProduct:     vi.fn(async (slug: string) => (slug === 'coque-iphone-16e-maroc-2' ? product() : null)),
    ...over,
  };
}

const call = (id: number, method: string, params?: unknown) => ({ jsonrpc: '2.0', id, method, params });

describe('MCP server — protocol', () => {
  it('initializes with the client protocol version when supported', async () => {
    const res = await handleMcpMessage(call(1, 'initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } }), deps());
    expect(res?.result).toMatchObject({
      protocolVersion: '2025-06-18',
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: 'remo-ma-catalogue' },
    });
  });

  it('answers an unknown protocol version with its newest one', async () => {
    const res = await handleMcpMessage(call(1, 'initialize', { protocolVersion: '1999-01-01' }), deps());
    expect((res?.result as { protocolVersion: string }).protocolVersion).toBe('2025-11-25');
  });

  it('accepts notifications without an answer', async () => {
    expect(await handleMcpMessage({ jsonrpc: '2.0', method: 'notifications/initialized' }, deps())).toBeNull();
  });

  it('rejects batches, non JSON-RPC messages and unknown methods', async () => {
    expect((await handleMcpMessage([call(1, 'ping')], deps()))?.error?.code).toBe(-32600);
    expect((await handleMcpMessage({ id: 1, method: 'ping' }, deps()))?.error?.code).toBe(-32600);
    expect((await handleMcpMessage(call(2, 'orders/create'), deps()))?.error?.code).toBe(-32601);
  });

  it('lists only read-only tools', async () => {
    const res = await handleMcpMessage(call(3, 'tools/list'), deps());
    const tools = (res?.result as { tools: typeof MCP_TOOLS }).tools;
    expect(tools.map(t => t.name)).toEqual(['search_products', 'get_product', 'get_store_policies']);
    for (const t of tools) expect(t.annotations.readOnlyHint).toBe(true);
  });
});

describe('MCP server — tools', () => {
  it('search_products returns published products with MAD prices', async () => {
    const d = deps();
    const res = await handleMcpMessage(call(4, 'tools/call', { name: 'search_products', arguments: { query: 'iphone 16e', limit: 3 } }), d);
    const result = res?.result as { content: { text: string }[]; structuredContent: { products: { slug: string; price: number; currency: string; url: string }[] } };
    expect(d.searchProducts).toHaveBeenCalledWith('iphone 16e', 3);
    expect(result.structuredContent.products).toEqual([
      expect.objectContaining({ slug: 'coque-iphone-16e-maroc-2', price: 99, currency: 'MAD', url: 'https://remo.ma/fr/product/coque-iphone-16e-maroc-2' }),
    ]);
    expect(result.content[0].text).toContain('99 MAD');
  });

  it('search_products validates its input', async () => {
    const res = await handleMcpMessage(call(5, 'tools/call', { name: 'search_products', arguments: { query: 'a' } }), deps());
    expect(res?.result).toMatchObject({ isError: true });
  });

  it('get_product returns the Markdown sheet and refuses numeric IDs', async () => {
    const okRes = await handleMcpMessage(call(6, 'tools/call', { name: 'get_product', arguments: { slug: 'coque-iphone-16e-maroc-2' } }), deps());
    expect((okRes?.result as { content: { text: string }[] }).content[0].text).toContain('99 MAD');

    const d = deps();
    const idRes = await handleMcpMessage(call(7, 'tools/call', { name: 'get_product', arguments: { slug: '12345' } }), d);
    expect(idRes?.result).toMatchObject({ isError: true });
    expect(d.getProduct).not.toHaveBeenCalled();
  });

  it('get_product hides unpublished products', async () => {
    const d = deps({ getProduct: vi.fn(async () => product({ status: 'inactive' })) });
    const res = await handleMcpMessage(call(8, 'tools/call', { name: 'get_product', arguments: { slug: 'brouillon' } }), d);
    expect(res?.result).toMatchObject({ isError: true });
  });

  it('get_store_policies gives fees by city and the ordering rules', async () => {
    const res = await handleMcpMessage(call(9, 'tools/call', { name: 'get_store_policies', arguments: { locale: 'fr' } }), deps());
    const text = (res?.result as { content: { text: string }[] }).content[0].text;
    expect(text).toContain('MAD');
    expect(text).toContain('/fr/checkout');
  });

  it('reports a catalogue outage as a tool error, not a crash', async () => {
    const d = deps({ searchProducts: vi.fn(async () => { throw new Error('WC down'); }) });
    const res = await handleMcpMessage(call(10, 'tools/call', { name: 'search_products', arguments: { query: 'galaxy' } }), d);
    expect(res?.result).toMatchObject({ isError: true });
  });

  it('refuses unknown tools', async () => {
    const res = await handleMcpMessage(call(11, 'tools/call', { name: 'place_order', arguments: {} }), deps());
    expect(res?.error?.code).toBe(-32602);
  });
});

describe('MCP server card', () => {
  it('names the server and its Streamable HTTP endpoint', () => {
    const card = buildServerCard();
    expect(card.name).toBe('ma.remo/catalogue');
    expect(card.serverInfo.name).toBe('remo-ma-catalogue');
    expect(card.description.length).toBeLessThanOrEqual(100);
    expect(card.remotes[0]).toMatchObject({ type: 'streamable-http', url: 'https://remo.ma/api/mcp' });
  });
});
