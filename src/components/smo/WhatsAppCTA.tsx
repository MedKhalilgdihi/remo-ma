'use client';

/**
 * WhatsAppCTA — Product-aware WhatsApp share / support button.
 *
 * Two modes:
 *   share   — "Partager sur WhatsApp" with product name + price + URL
 *   support — "Commander via WhatsApp" → opens chat with Remo.ma support
 *
 * Shown on product pages as secondary CTA after Add to Cart.
 * On mobile this opens WhatsApp directly; on desktop it shows a QR tooltip.
 */

import { MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { buildWhatsAppUrl, buildWhatsAppSupportUrl } from '@/lib/smo';

interface WhatsAppCTAProps {
  mode:        'share' | 'support';
  locale:      string;
  productName: string;
  price?:      number;
  productUrl?: string;
  className?:  string;
  size?:       'sm' | 'md';
}

export default function WhatsAppCTA({
  mode,
  locale,
  productName,
  price,
  productUrl,
  className,
  size = 'md',
}: WhatsAppCTAProps) {
  const isAr = locale === 'ar';

  const href = mode === 'support'
    ? buildWhatsAppSupportUrl(locale, productName)
    : buildWhatsAppUrl({
        url:   productUrl ?? 'https://remo.ma',
        title: productName,
        text:  price !== undefined
          ? (isAr
              ? `${price.toLocaleString()} درهم — التوصيل لجميع مدن المغرب 🇲🇦`
              : `${price.toLocaleString()} MAD — Livraison partout au Maroc 🇲🇦`)
          : undefined,
      });

  const label = mode === 'support'
    ? (isAr ? 'اطلب عبر واتساب' : 'Commander via WhatsApp')
    : (isAr ? 'شارك على واتساب' : 'Partager sur WhatsApp');

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'inline-flex items-center justify-center gap-2 font-semibold rounded-[var(--radius-md)] transition-all duration-150',
        'bg-[#25D366] text-white hover:bg-[#1ebe5a] active:scale-[0.98]',
        size === 'sm'
          ? 'px-3 py-1.5 text-[12px]'
          : 'px-4 py-2.5 text-[14px]',
        className,
      )}
      aria-label={label}
    >
      <MessageCircle size={size === 'sm' ? 14 : 17} />
      {label}
    </a>
  );
}
