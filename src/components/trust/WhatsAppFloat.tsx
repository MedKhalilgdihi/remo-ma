'use client';

/**
 * WhatsAppFloat — round WhatsApp button on every page.
 *
 * Renders NOTHING until NEXT_PUBLIC_WHATSAPP_NUMBER holds a real number
 * (getPublicWhatsAppNumber rejects empty values and placeholders). To turn it
 * on: add the variable in Hostinger (Node.js app → Environment variables),
 * e.g. NEXT_PUBLIC_WHATSAPP_NUMBER=2126XXXXXXXX, then rebuild/redeploy
 * (NEXT_PUBLIC_* values are inlined at build time).
 *
 * Placement: mobile bottom-left above the bottom nav (the cart button is on
 * the right); desktop bottom-right. Hidden on checkout (no distraction while
 * ordering) and, on mobile, on product pages where the sticky buy bar and the
 * product's own WhatsApp card already sit.
 */

import { usePathname } from 'next/navigation';
import { useLocale } from 'next-intl';
import { cn } from '@/lib/utils';
import { getPublicWhatsAppNumber } from '@/lib/geo/facts';

export default function WhatsAppFloat() {
  const pathname = usePathname() ?? '';
  const locale   = useLocale();
  const isAr     = locale === 'ar';
  const number   = getPublicWhatsAppNumber();

  if (!number || pathname.includes('/checkout')) return null;

  const isProductPage = pathname.includes('/product/');
  const text = isAr
    ? 'مرحباً Remo.ma، لدي سؤال:'
    : 'Bonjour Remo.ma, j’ai une question :';
  const label = isAr ? 'راسلنا على واتساب' : 'Nous écrire sur WhatsApp';

  return (
    <a
      href={`https://wa.me/${number}?text=${encodeURIComponent(text)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className={cn(
        'fixed z-40 items-center justify-center',
        'w-[52px] h-[52px] rounded-full',
        'bg-[#25D366] text-white shadow-[0_4px_18px_rgba(0,0,0,0.22)]',
        'active:scale-95 transition-transform duration-150',
        'bottom-[70px] left-4 md:bottom-6 md:left-auto md:right-6',
        isProductPage ? 'hidden md:flex' : 'flex',
      )}
    >
      <svg width={26} height={26} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
        <path d="M12 0C5.373 0 0 5.373 0 12c0 2.122.554 4.116 1.523 5.845L.057 23.928a.5.5 0 0 0 .615.612l6.189-1.622A11.94 11.94 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22a9.94 9.94 0 0 1-5.065-1.381l-.363-.215-3.773.989.999-3.662-.234-.374A9.944 9.944 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
      </svg>
    </a>
  );
}
