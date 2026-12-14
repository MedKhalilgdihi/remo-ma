/**
 * GET /.well-known/mcp/server-card.json — MCP Server Card (discovery)
 * Describes the read-only MCP server at /api/mcp (lib/agents/mcp-server.ts).
 * Static; the dot in the path keeps it outside the next-intl middleware.
 */

import { buildServerCard } from '@/lib/agents/mcp-server';

export const dynamic = 'force-static';

export function GET(): Response {
  return new Response(JSON.stringify(buildServerCard(), null, 2), {
    headers: {
      'Content-Type':                'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control':               'public, max-age=3600, s-maxage=86400',
    },
  });
}
