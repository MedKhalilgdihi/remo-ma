/**
 * lib/catalog/device-pages.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Which /compatibilite/{device} pages have real content.
 *
 * Same rule as the page itself (compatibilite/[deviceSlug]/page.tsx sets
 * noindex without it): a device counts when an in-stock product with an image
 * names the device's exact model in its French title. Shared by the sitemap
 * and llms.txt / agents.md, so neither lists an empty, noindex page.
 */

import { DEVICE_ENTITIES, type DeviceEntity } from '@/lib/knowledge/EntityGraph';
import { extractModels, namesModel } from '@/lib/catalog/models';
import type { Product } from '@/types';

export function devicesWithProducts(products: readonly Product[]): DeviceEntity[] {
  return DEVICE_ENTITIES.filter(device => {
    const model = extractModels(device.nameFr)[0];
    return !!model && products.some(p =>
      p.status !== 'out_of_stock' && !!p.images[0]?.url && namesModel(p.name.fr, model),
    );
  });
}
