/**
 * lib/agents/mcp-info.ts — public facts about Remo.ma's agent interfaces.
 * ─────────────────────────────────────────────────────────────────────────────
 * One source for the MCP server (/api/mcp), its server card
 * (/.well-known/mcp/server-card.json), the WebMCP tools on the pages, and
 * the text of llms.txt / agents.md, so they never disagree.
 *
 * Everything here is READ-ONLY: search the catalogue, read a product, read
 * the store policies. There is no ordering tool — orders are placed by the
 * shopper on the site (cash on delivery). Client-safe: no server imports.
 */

export const AGENT_SITE_URL = 'https://remo.ma';

export const MCP_PATH          = '/api/mcp';
export const MCP_ENDPOINT      = `${AGENT_SITE_URL}${MCP_PATH}`;
export const MCP_CARD_PATH     = '/.well-known/mcp/server-card.json';
export const MCP_CARD_URL      = `${AGENT_SITE_URL}${MCP_CARD_PATH}`;

/** Newest first. The server answers `initialize` with the client's version when listed. */
export const MCP_PROTOCOL_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'] as const;

export const MCP_SERVER_INFO = {
  name:    'remo-ma-catalogue',
  title:   'Remo.ma — catalogue (lecture seule)',
  version: '1.0.0',
} as const;

/** Read-only MCP tools (see lib/agents/mcp-server.ts). */
export const MCP_TOOL_NAMES = ['search_products', 'get_product', 'get_store_policies'] as const;

/** WebMCP tools exposed by the pages themselves (in-browser agents). */
export const WEBMCP_FORM_TOOL   = 'search_products';   // declarative <form toolname> on the homepage
export const WEBMCP_SCRIPT_TOOL = 'search_catalog';    // navigator/document.modelContext.registerTool
