/**
 * Global 404 — any URL that matches no page (/fr/xyz, /xyz, /wp-admin…).
 *
 * Answers a real 404 with a page of its own. It used to call redirect('/ar'):
 * a browser or a rendering agent landed on the Arabic homepage (200) instead
 * of a 404. Hostinger's AI visibility check failed on it (Dec 2026: "A
 * non-existent URL did not return a 404").
 *
 * Its own <html>, no header/footer: those belong to app/[locale]/layout.tsx.
 *
 * Language: the page holds both, and LANGUAGE_SCRIPT shows Arabic under /ar
 * before the first paint (French without JavaScript). It used to read the
 * request headers instead: Next.js includes this file in the payload of EVERY
 * page of the site, so none of them could be stored. Never call headers() here
 * (src/__tests__/static-pages.test.ts). Next adds the noindex robots tag.
 */

import type { Metadata } from 'next';
import HtmlDocument from '@/app/HtmlDocument';
import NotFoundMain from '@/app/NotFoundMain';

export const metadata: Metadata = { title: 'Page introuvable · الصفحة غير موجودة' };

const LANGUAGE_SCRIPT =
  "if(/^\\/ar(\\/|$)/.test(location.pathname)){var r=document.documentElement;r.lang='ar';r.dir='rtl';}";
const LANGUAGE_STYLE =
  'html[lang=fr] [data-only=ar],html[lang=ar] [data-only=fr]{display:none}';

export default function GlobalNotFound() {
  return (
    <HtmlDocument locale="fr">
      <script dangerouslySetInnerHTML={{ __html: LANGUAGE_SCRIPT }} />
      <style dangerouslySetInnerHTML={{ __html: LANGUAGE_STYLE }} />
      <NotFoundMain />
    </HtmlDocument>
  );
}
