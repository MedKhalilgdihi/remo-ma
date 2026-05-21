/**
 * Global 404 - catches routes outside the [locale] segment.
 *
 * With localePrefix 'as-needed', the middleware redirects /fr back to /,
 * so redirecting here to /fr would cause an infinite loop. We send users
 * to the Arabic locale (which keeps its prefix). The locale switcher lets
 * them flip back to French.
 */
import { redirect } from 'next/navigation';

export default function GlobalNotFound() {
  redirect('/ar');
}
