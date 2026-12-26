import type { ReadonlyURLSearchParams } from 'next/navigation';

/**
 * Next.js types these hooks as "maybe null" as soon as src/pages exists,
 * because they are null in a component used there. The only file in src/pages
 * is 500.tsx, which uses none of them: in src/app they always have a value.
 */
declare module 'next/navigation' {
  export function useSearchParams(): ReadonlyURLSearchParams;
  export function usePathname(): string;
}
