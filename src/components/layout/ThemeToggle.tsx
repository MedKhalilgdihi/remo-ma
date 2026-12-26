'use client';

/**
 * Light / dark switch.
 *
 * Adds or removes `dark` on <html> and remembers the choice in
 * localStorage ("remo-theme"). The inline script in app/HtmlDocument.tsx applies
 * the saved choice before the first paint, so pages never flash white.
 * All colours come from globals.css (.dark tokens).
 *
 * The button reads the theme from <html> through useSyncExternalStore
 * (no setState inside an effect — the react-hooks lint rule fails the
 * build on that pattern).
 */

import { useSyncExternalStore } from 'react';
import { Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';

const STORAGE_KEY = 'remo-theme';

/** Re-render whenever the class list of <html> changes (this button or another one). */
function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  return () => observer.disconnect();
}

const isDark       = () => document.documentElement.classList.contains('dark');
const isDarkServer = () => false; // the server cannot know the stored choice

export default function ThemeToggle({
  locale,
  className,
  showLabel = false,
}: {
  locale:     string;
  className?: string;
  /** Text next to the icon (mobile drawer) */
  showLabel?: boolean;
}) {
  const isAr = locale === 'ar';
  const dark = useSyncExternalStore(subscribe, isDark, isDarkServer);

  const toggle = () => {
    const root = document.documentElement;
    const next = !root.classList.contains('dark');
    root.classList.toggle('dark', next);
    root.style.colorScheme = next ? 'dark' : 'light';
    try {
      localStorage.setItem(STORAGE_KEY, next ? 'dark' : 'light');
    } catch {
      /* private mode: the choice lasts for this page only */
    }
  };

  const label = dark
    ? (isAr ? 'الوضع الفاتح' : 'Mode clair')
    : (isAr ? 'الوضع الداكن' : 'Mode sombre');

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)]',
        'text-[var(--color-text-primary)] hover:bg-[var(--color-surface-muted)] transition-colors',
        showLabel ? 'h-9 px-3 text-[13px] font-medium' : 'w-10 h-10',
        className,
      )}
    >
      {dark ? <Sun size={19} strokeWidth={1.75} aria-hidden="true" /> : <Moon size={18} strokeWidth={1.75} aria-hidden="true" />}
      {showLabel && <span>{label}</span>}
    </button>
  );
}
