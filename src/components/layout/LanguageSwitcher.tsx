'use client';

/**
 * LanguageSwitcher — FR / AR pill toggle.
 *
 * Reads the current pathname, swaps /fr/ ↔ /ar/ and navigates.
 * Placed in the Header right section.
 */

import { usePathname, useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { cn } from '@/lib/utils';

export default function LanguageSwitcher() {
  const locale   = useLocale();
  const pathname = usePathname();
  const router   = useRouter();

  const switchTo = locale === 'fr' ? 'ar' : 'fr';

  const handleSwitch = () => {
    // Replace the locale segment in the current URL
    // e.g. /fr/category/gaming → /ar/category/gaming
    const newPath = pathname.replace(/^\/(fr|ar)/, `/${switchTo}`);
    router.push(newPath);
  };

  return (
    <button
      type="button"
      onClick={handleSwitch}
      aria-label={switchTo === 'ar' ? 'تبديل إلى العربية' : 'Passer au français'}
      className={cn(
        'flex items-center gap-[3px] h-[28px] px-[9px] rounded-full',
        'border border-[var(--color-surface-border)]',
        'text-[11px] font-semibold',
        'text-[var(--color-text-muted)]',
        'hover:border-[var(--color-text-primary)] hover:text-[var(--color-text-primary)]',
        'transition-all duration-150 cursor-pointer select-none',
        'flex-none',
      )}
    >
      {/* Current locale faded — target locale bold */}
      <span className="opacity-40">{locale === 'fr' ? 'FR' : 'ع'}</span>
      <span className="opacity-25 text-[9px]">|</span>
      <span>{switchTo === 'fr' ? 'FR' : 'ع'}</span>
    </button>
  );
}
