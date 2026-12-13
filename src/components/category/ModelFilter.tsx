'use client';

/**
 * ModelFilter — "Votre modèle de téléphone" on category pages.
 *
 * One native <select> (fast and familiar on phones, grouped by brand when the
 * category mixes brands). Picking a model loads ?modele=<key>: the server
 * then lists every product of the category made for that model, across all
 * pages. The list of models comes from the product titles
 * (lib/catalog/model-filter.ts) — no model is shown that has no product.
 */

import { useTransition } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { Smartphone, X, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MODEL_PARAM, type ModelOption } from '@/lib/catalog/model-filter';

interface ModelFilterProps {
  options:   ModelOption[];
  activeKey?: string;
  isRTL:     boolean;
}

export default function ModelFilter({ options, activeKey, isRTL }: ModelFilterProps) {
  const router       = useRouter();
  const pathname     = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  if (options.length < 2) return null;

  const brands = [...new Set(options.map(o => o.brand))];
  const active = options.find(o => o.key === activeKey);

  const go = (key: string) => {
    const next = new URLSearchParams(searchParams.toString());
    next.delete('page');
    if (key) next.set(MODEL_PARAM, key);
    else next.delete(MODEL_PARAM);
    const qs = next.toString();
    startTransition(() => { router.push(`${pathname}${qs ? `?${qs}` : ''}`); });
  };

  const optionLabel = (o: ModelOption) => `${o.label} (${o.count})`;

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="border-b border-[var(--color-surface-border)] bg-white">
      <div className="container-remo flex flex-wrap items-center gap-3 py-3">
        <label htmlFor="model-filter" className="flex items-center gap-2 text-[13.5px] font-semibold text-[var(--color-text-primary)]">
          <Smartphone size={16} strokeWidth={1.9} aria-hidden="true" />
          {isRTL ? 'موديل هاتفك' : 'Votre modèle'}
        </label>

        <div className="relative min-w-0 flex-1 sm:max-w-[360px]">
          <select
            id="model-filter"
            value={active?.key ?? ''}
            onChange={e => go(e.target.value)}
            disabled={pending}
            className={cn(
              'h-11 w-full appearance-none rounded-[var(--radius-md)] border bg-white text-[14px]',
              'text-[var(--color-text-primary)] outline-none transition-colors cursor-pointer',
              isRTL ? 'pl-10 pr-3.5' : 'pl-3.5 pr-10',
              active
                ? 'border-[var(--color-primary)] font-semibold'
                : 'border-[var(--color-surface-border)] focus:border-[var(--color-text-primary)]',
              pending && 'opacity-60',
            )}
          >
            <option value="">{isRTL ? 'كل الموديلات' : 'Tous les modèles'}</option>
            {brands.length > 1
              ? brands.map(brand => (
                  <optgroup key={brand} label={brand}>
                    {options.filter(o => o.brand === brand).map(o => (
                      <option key={o.key} value={o.key}>{optionLabel(o)}</option>
                    ))}
                  </optgroup>
                ))
              : options.map(o => <option key={o.key} value={o.key}>{optionLabel(o)}</option>)}
          </select>
          <ChevronDown
            size={16}
            strokeWidth={1.75}
            aria-hidden="true"
            className={cn('pointer-events-none absolute top-1/2 -translate-y-1/2 text-[var(--color-text-subtle)]', isRTL ? 'left-3' : 'right-3')}
          />
        </div>

        {active && (
          <button
            type="button"
            onClick={() => go('')}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--color-surface-border)] px-3 text-[12.5px] font-medium text-[var(--color-text-secondary)] hover:border-[var(--color-text-primary)]"
          >
            <X size={13} strokeWidth={2} aria-hidden="true" />
            {isRTL ? 'إلغاء الموديل' : 'Retirer le modèle'}
          </button>
        )}
      </div>
    </div>
  );
}
