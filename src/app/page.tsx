import { redirect } from 'next/navigation';

/**
 * Root page — fallback redirect.
 *
 * With `localePrefix: 'always'`, the middleware intercepts all requests
 * and redirects `/` → `/fr` (default locale). This file only runs if
 * the middleware is bypassed (e.g. direct static export).
 */
export default function RootPage() {
  redirect('/fr');
}
