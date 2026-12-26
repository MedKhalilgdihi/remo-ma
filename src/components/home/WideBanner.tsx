/**
 * WideBanner — two full-width banner styles for the homepage.
 *
 *  'finder'   → ModelFinder: search by phone model, brand chips, model links.
 *  'services' → ServicesBanner: delivery by city, order tracking, cases.
 *
 * Server part: only picks the data the two drawings need.
 */

import { phoneCategoryLabel, withProducts } from '@/lib/catalog/phone-brands';
import { devicePath, type DeviceEntry } from '@/lib/catalog/device-index';
import ModelFinder from './ModelFinder';
import ServicesBanner from './ServicesBanner';
import type { Category } from '@/types';

interface WideBannerProps {
  locale:          string;
  variant:         'finder' | 'services';
  /** Real sub-categories for the finder chips */
  phoneCategories?: Category[];
  /** Models with an indexed /compatibilite page (finder links) */
  devices?:         Pick<DeviceEntry, 'key' | 'label'>[];
}

export default function WideBanner({ locale, variant, phoneCategories = [], devices = [] }: WideBannerProps) {
  if (variant === 'services') return <ServicesBanner locale={locale} />;
  return (
    <ModelFinder
      locale={locale}
      brands={withProducts(phoneCategories).slice(0, 6).map(cat => [cat.slug, phoneCategoryLabel(cat, locale).title])}
      models={devices.map(device => [device.key, device.label])}
      modelsPath={devicePath(locale, '')}
    />
  );
}
