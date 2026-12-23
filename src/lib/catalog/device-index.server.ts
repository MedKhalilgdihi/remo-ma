/**
 * lib/catalog/device-index.server.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * The device index of the live catalogue (lib/catalog/device-index.ts), built
 * once per request (React cache) from a light, hourly-cached WooCommerce
 * request.
 */

import 'server-only';
import { cache } from 'react';
import { getCatalogRows } from '@/lib/woocommerce.server';
import { buildDeviceIndex, type DeviceIndex } from './device-index';

/**
 * For the pages that are about devices: throws when WooCommerce is
 * unreachable, so an outage answers "error, come back later" and never "this
 * model does not exist" (404).
 */
export const requireDeviceIndex = cache(async (): Promise<DeviceIndex> =>
  buildDeviceIndex(await getCatalogRows()));

/** For pages that only link to devices: empty index, no links, during an outage. */
export const getDeviceIndex = cache(async (): Promise<DeviceIndex> =>
  requireDeviceIndex().catch(() => buildDeviceIndex([])));
