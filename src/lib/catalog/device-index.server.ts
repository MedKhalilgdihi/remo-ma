/**
 * lib/catalog/device-index.server.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * The device index of the live catalogue (lib/catalog/device-index.ts), built
 * once per request (React cache) from a light, hourly-cached WooCommerce
 * request. When WooCommerce is unreachable the index is empty: pages then 404
 * or list nothing rather than inventing devices.
 */

import 'server-only';
import { cache } from 'react';
import { getCatalogRows } from '@/lib/woocommerce.server';
import { buildDeviceIndex, type DeviceIndex } from './device-index';

export const getDeviceIndex = cache(async (): Promise<DeviceIndex> => {
  const rows = await getCatalogRows().catch(() => []);
  return buildDeviceIndex(rows);
});
