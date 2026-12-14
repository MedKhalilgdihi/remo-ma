/**
 * /api/mcp — Remo.ma MCP server (Streamable HTTP, stateless, read-only)
 * ─────────────────────────────────────────────────────────────────────────────
 * POST one JSON-RPC message → JSON answer (202 for notifications).
 * GET  → 405: this server opens no SSE stream (allowed by the transport spec).
 * No session, no authentication: every tool only reads public catalogue
 * data (lib/agents/mcp-server.ts). CORS is open so in-browser agents and
 * MCP inspectors can call it. Discovery: /.well-known/mcp/server-card.json.
 * Outside the next-intl middleware (matcher excludes api/).
 */

import { getProduct, searchProducts } from '@/lib/woocommerce.server';
import { handleMcpMessage, rpcError, JSONRPC, type McpDeps } from '@/lib/agents/mcp-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BODY_BYTES = 64 * 1024;

const CORS: Record<string, string> = {
  'Access-Control-Allow-Origin':   '*',
  'Access-Control-Allow-Methods':  'POST, GET, OPTIONS',
  'Access-Control-Allow-Headers':  'Content-Type, Accept, Authorization, Mcp-Session-Id, MCP-Protocol-Version, Last-Event-ID',
  'Access-Control-Expose-Headers': 'Mcp-Session-Id, MCP-Protocol-Version',
  'Access-Control-Max-Age':        '86400',
};

const deps: McpDeps = {
  searchProducts: (query, limit) =>
    searchProducts(query, { per_page: limit }),
  getProduct: slug => getProduct(slug, { revalidate: 300 }),
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

export async function POST(req: Request): Promise<Response> {
  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) {
    return json(rpcError(null, JSONRPC.INVALID_REQUEST, 'Request too large.'), 413);
  }

  let message: unknown;
  try {
    message = JSON.parse(raw);
  } catch {
    return json(rpcError(null, JSONRPC.PARSE_ERROR, 'Parse error: body must be JSON.'), 400);
  }

  const response = await handleMcpMessage(message, deps);
  if (response === null) {
    return new Response(null, { status: 202, headers: CORS });
  }
  const status = response.error && response.id === null ? 400 : 200;
  return json(response, status);
}

export function GET(): Response {
  return new Response('This MCP server answers JSON-RPC over POST (Streamable HTTP) and opens no SSE stream.\n', {
    status: 405,
    headers: { ...CORS, Allow: 'POST, OPTIONS', 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

export function DELETE(): Response {
  // No sessions to end
  return new Response(null, { status: 405, headers: { ...CORS, Allow: 'POST, OPTIONS' } });
}

export function OPTIONS(): Response {
  return new Response(null, { status: 204, headers: CORS });
}
