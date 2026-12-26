'use client';

/**
 * Keeps the dark theme when the visitor changes language.
 *
 * <html> belongs to app/[locale]/layout.tsx: going from /fr to /ar without a
 * full page load replaces its attributes (that is what updates lang and dir),
 * and with them the `dark` class added by the inline script. This component is
 * mounted again with the new layout and puts the class back before the paint.
 */

import { useLayoutEffect } from 'react';

export default function ThemeKeeper() {
  useLayoutEffect(() => {
    try {
      if (localStorage.getItem('remo-theme') === 'dark') {
        document.documentElement.classList.add('dark');
        document.documentElement.style.colorScheme = 'dark';
      }
    } catch {
      /* private mode: nothing was saved */
    }
  }, []);

  return null;
}
