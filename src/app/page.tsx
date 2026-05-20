import { redirect } from 'next/navigation';

/**
 * Root page — redirects to the default locale.
 * next-intl middleware handles locale detection,
 * but this ensures a clean fallback.
 */
export default function RootPage() {
  redirect('/fr');
}
