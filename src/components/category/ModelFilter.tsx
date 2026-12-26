/**
 * ModelFilter — "Votre modèle de téléphone" on category pages.
 *
 * Server part: groups the models by brand in the shortest form, because the
 * list is in the page twice (the <option>s, and the data React needs). The
 * <select> itself is ModelSelect.
 */

import ModelSelect, { type ModelGroup } from './ModelSelect';
import type { ModelOption } from '@/lib/catalog/model-filter';

interface ModelFilterProps {
  options:    ModelOption[];
  activeKey?: string;
  isRTL:      boolean;
}

export default function ModelFilter({ options, activeKey, isRTL }: ModelFilterProps) {
  if (options.length < 2) return null;

  const groups = new Map<string, ModelGroup[1]>();
  for (const { key, label, brand, count } of options) {
    const models = groups.get(brand) ?? [];
    models.push([key, `${label} (${count})`]);
    groups.set(brand, models);
  }
  return <ModelSelect groups={[...groups]} activeKey={activeKey} isRTL={isRTL} />;
}
