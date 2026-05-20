// Static i18n configuration — safe to import anywhere (client + server).
// Request-time config lives in ./request.ts (server-only).

export const locales = ['fr', 'ar'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'fr';

export const localeConfig: Record<Locale, { label: string; dir: 'ltr' | 'rtl'; flag: string }> = {
  fr: { label: 'Français', dir: 'ltr', flag: '🇫🇷' },
  ar: { label: 'العربية', dir: 'rtl', flag: '🇲🇦' },
};
