/**
 * DEPRECATED — do not import from this file.
 *
 * The WooCommerce layer has been split into two modules:
 *
 *   @/lib/woocommerce.server  — server-only API client (WC REST API, secret keys)
 *                               Safe in: Server Components, Route Handlers, server actions
 *
 *   @/lib/woocommerce.client  — browser-safe helpers (NEXT_PUBLIC_* vars only)
 *                               Safe in: Client Components ('use client')
 *
 * This file intentionally exports nothing to prevent accidental barrel imports
 * that would bundle server secrets into the client.
 */

export {};
