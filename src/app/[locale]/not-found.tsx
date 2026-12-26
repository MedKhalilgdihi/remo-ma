/**
 * 404 page — locale-aware.
 * Shown when a product/category slug isn't found via notFound().
 */
'use client';

import { useEffect } from 'react';
import Link from '@/components/ui/ShopLink';
import { useLocale } from 'next-intl';
import { Home, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function NotFound() {
  const locale = useLocale();
  const isAr   = locale === 'ar';

  // Track 404 in GA4 for broken link detection
  useEffect(() => {
    if (typeof window !== 'undefined' && 'gtag' in window) {
      const gtag = (window as unknown as Record<string, (...args: unknown[]) => void>).gtag;
      gtag('event', 'page_not_found', {
        event_category: '404',
        event_label: window.location.pathname,
        page_path: window.location.pathname,
        page_referrer: document.referrer || '(direct)',
      });
    }
  }, []);

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center',
        'min-h-[60svh] px-6 py-20',
        isAr && 'text-right items-end',
      )}
    >
      {/* Soft number */}
      <p
        className="text-[120px] sm:text-[160px] font-black leading-none select-none"
        style={{
          background: 'linear-gradient(135deg, #E9ECEF 0%, #DEE2E6 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}
        aria-hidden="true"
      >
        404
      </p>

      <div className="flex flex-col gap-3 mt-2 max-w-[340px]">
        <h1 className="text-[length:var(--text-section-lg)] font-black text-[var(--color-text-primary)] tracking-[-0.02em]">
          {isAr ? 'الصفحة غير موجودة' : 'Page introuvable'}
        </h1>
        <p className="text-[14px] text-[var(--color-text-muted)] leading-relaxed">
          {isAr
            ? 'يبدو أن هذه الصفحة لا وجود لها أو تم نقلها. تحقق من الرابط أو ابدأ من الصفحة الرئيسية.'
            : 'Cette page n\'existe pas ou a été déplacée. Vérifiez l\'URL ou retournez à l\'accueil.'
          }
        </p>
      </div>

      <div className={cn('flex gap-3 mt-8 flex-wrap', isAr && 'flex-row-reverse')}>
        <Link
          href={`/${locale}`}
          className={cn(
            'inline-flex items-center gap-2',
            'h-11 px-5 rounded-[var(--radius-md)]',
            'bg-[var(--color-text-primary)] text-white',
            'text-[13.5px] font-bold',
            'hover:bg-[var(--color-cta)] transition-colors duration-150',
          )}
        >
          <Home size={15} strokeWidth={2.5} />
          {isAr ? 'الصفحة الرئيسية' : 'Accueil'}
        </Link>

        <Link
          href={`/${locale}/search`}
          className={cn(
            'inline-flex items-center gap-2',
            'h-11 px-5 rounded-[var(--radius-md)]',
            'border border-[var(--color-surface-border)]',
            'text-[13.5px] font-semibold text-[var(--color-text-primary)]',
            'hover:bg-[var(--color-surface-muted)] transition-colors duration-150',
          )}
        >
          <Search size={15} strokeWidth={2} />
          {isAr ? 'البحث' : 'Rechercher'}
        </Link>
      </div>
    </div>
  );
}
