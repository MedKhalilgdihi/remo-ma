import { redirect } from 'next/navigation';

/**
 * Root page — fallback only.
 *
 * The next-intl middleware ('as-needed' prefix mode) normally rewrites
 * `/` to `/[locale]/page.tsx` for the default locale before this page is
 * ever rendered. This file only runs if middleware is bypassed.
 *
 * IMPORTANT: We must NOT redirect to `/fr`. With `localePrefix: 'as-needed'`,
 * the middleware redirects `/fr` back to `/`, which would cause an infinite
 * loop. The Arabic locale (non-default) is reachable at `/ar`.
 */
export default function RootPage() {
  redirect('/ar');
}
