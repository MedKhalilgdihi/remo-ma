/**
 * Global 404 — catches routes outside [locale] segment.
 * Redirects to the French 404 page for consistency.
 */
import { redirect } from 'next/navigation';

export default function GlobalNotFound() {
  redirect('/fr');
}
