import createMiddleware from 'next-intl/middleware';
import { locales, defaultLocale } from './i18n/config';

export default createMiddleware({
  locales,
  defaultLocale,
  localePrefix: 'as-needed', // /fr/... only if not default; / maps to 'fr'
});

export const config = {
  matcher: [
    // Match all paths except static files and Next.js internals
    '/((?!_next|_vercel|.*\\..*).*)',
  ],
};
