import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Pages are rendered once, stored, then served to every visitor. One call that
 * reads the request (headers, cookies, next-intl's getLocale) in a shared file
 * silently puts the whole site back to "rendered on every visit"; a page that
 * reads the query string without `revalidate = 0` answers 500 in production.
 */

const SRC = join(process.cwd(), 'src');

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === '__tests__' ? [] : files(path);
    return /\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

/** Source without comments, so an explanation that names headers() is fine. */
function code(path: string): string {
  return readFileSync(path, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|\s)\/\/.*$/gm, '$1');
}

const READS_REQUEST = /\b(headers|cookies|connection|draftMode|getLocale|unstable_noStore)\(\)/;
const all    = files(SRC).map(path => ({ name: relative(SRC, path), source: code(path) }));
const routes = all.filter(f => f.name.startsWith(join('app', '[locale]')) && /(page|layout)\.tsx$/.test(f.name));

describe('stored pages', () => {
  it('no component, layout or page reads the request', () => {
    const offenders = all
      .filter(f => f.name.endsWith('.tsx') && READS_REQUEST.test(f.source))
      .map(f => f.name);
    expect(offenders).toEqual([]);
  });

  it('isDirectVisit() is used by the category layout only (a dynamic route)', () => {
    const users = routes.filter(f => f.source.includes('isDirectVisit(')).map(f => f.name);
    expect(users).toEqual([join('app', '[locale]', 'category', '[slug]', 'layout.tsx')]);
  });

  it('a page that reads the query string on the server is rendered on each request', () => {
    const missing = routes
      .filter(f => /searchParams:\s*Promise</.test(f.source) && !/export const revalidate = 0;/.test(f.source))
      .map(f => f.name);
    expect(missing).toEqual([]);
  });

  it('a page with a variable address can be stored (generateStaticParams) or says revalidate = 0', () => {
    const missing = routes
      .filter(f => f.name.endsWith('page.tsx') && /\[(?!locale\])/.test(f.name))
      .filter(f => !/generateStaticParams|export const revalidate = 0;/.test(f.source))
      .map(f => f.name);
    expect(missing).toEqual([]);
  });
});

describe('links', () => {
  it('every link goes through ShopLink: next/link fetches each page in sight', () => {
    const direct = all
      .filter(f => /from 'next\/link'/.test(f.source))
      .map(f => f.name);
    expect(direct).toEqual([join('components', 'ui', 'ShopLink.tsx')]);
  });
});
