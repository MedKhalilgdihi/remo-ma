'use client';

/**
 * LanguageSwitcher — one clear button showing the OTHER language
 * ("العربية" on French pages, "Français" on Arabic pages).
 *
 * Reads the current pathname, swaps /fr ↔ /ar and keeps the query string.
 */

import { usePathname, useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { Globe } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function LanguageSwitcher({ className }: { className?: string }) {
  const locale   = useLocale();
  const pathname = usePathname();
  const router   = useRouter();

  const switchTo = locale === 'fr' ? 'ar' : 'fr';

  const handleSwitch = () => {
    // /fr/category/gaming?page=2 → /ar/category/gaming?page=2
    // (query read at click time: useSearchParams would need a Suspense boundary)
    const path = pathname.replace(/^\/(fr|ar)(?=\/|$)/, `/${switchTo}`);
    router.push(path + window.location.search);
  };

  return (
    <button
      type="button"
      onClick={handleSwitch}
      lang={switchTo}
      aria-label={switchTo === 'ar' ? 'التبديل إلى العربية' : 'Passer en français'}
      className={cn(
        'inline-flex h-9 flex-none items-center gap-1.5 rounded-full px-3',
        'border border-[var(--color-surface-border)] bg-white',
        'text-[13px] font-medium text-[var(--color-text-secondary)]',
        'transition-colors duration-150 hover:border-[var(--color-text-primary)] hover:text-[var(--color-text-primary)]',
        'cursor-pointer select-none',
        className,
      )}
    >
      <Globe size={15} strokeWidth={1.75} aria-hidden="true" />
      <span>{switchTo === 'ar' ? 'العربية' : 'Français'}</span>
    </button>
  );
}
