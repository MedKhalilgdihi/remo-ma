'use client';

/**
 * ShareButton — Universal social share component.
 *
 * Uses the Web Share API when available (Android Chrome, iOS Safari).
 * Falls back to a dropdown with: WhatsApp, Facebook, X, Telegram, Copy Link.
 *
 * Props:
 *   target   — { url, title, text } share payload
 *   locale   — 'fr' | 'ar'
 *   compact  — icon-only button (no label)
 *   className
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import { Share2, Copy, Check, MessageCircle, Facebook, X, Send } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  buildWhatsAppUrl,
  buildFacebookUrl,
  buildXUrl,
  buildTelegramUrl,
} from '@/lib/smo';
import type { ShareTarget } from '@/lib/smo';

interface ShareButtonProps {
  target:     ShareTarget;
  locale:     string;
  compact?:   boolean;
  className?: string;
}

export default function ShareButton({
  target,
  locale,
  compact = false,
  className,
}: ShareButtonProps) {
  const isAr         = locale === 'ar';
  const [open, setOpen]     = useState(false);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleShare = useCallback(async () => {
    // Try native Web Share API first
    if (navigator.share) {
      try {
        await navigator.share({
          title: target.title,
          text:  target.text,
          url:   target.url,
        });
        return;
      } catch {
        // User cancelled or not supported — fall through to dropdown
      }
    }
    setOpen(prev => !prev);
  }, [target]);

  const copyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(target.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback: select text
    }
    setOpen(false);
  }, [target.url]);

  const label = isAr ? 'مشاركة' : 'Partager';

  const items = [
    {
      id:    'whatsapp',
      icon:  <MessageCircle size={16} className="text-[#25D366]" />,
      label: 'WhatsApp',
      href:  buildWhatsAppUrl(target),
    },
    {
      id:    'facebook',
      icon:  <Facebook size={16} className="text-[#1877F2]" />,
      label: 'Facebook',
      href:  buildFacebookUrl(target.url),
    },
    {
      id:    'x',
      icon:  <X size={16} className="text-[var(--color-text-primary)]" />,
      label: 'X / Twitter',
      href:  buildXUrl(target),
    },
    {
      id:    'telegram',
      icon:  <Send size={16} className="text-[#229ED9]" />,
      label: 'Telegram',
      href:  buildTelegramUrl(target),
    },
  ];

  return (
    <div className={cn('relative', className)} ref={menuRef} dir={isAr ? 'rtl' : 'ltr'}>
      {/* Trigger button */}
      <button
        onClick={handleShare}
        type="button"
        className={cn(
          'flex items-center gap-2 px-3 py-2 rounded-[var(--radius-md)]',
          'border border-[var(--color-surface-border)]',
          'bg-[var(--color-surface-card)] hover:bg-[var(--color-surface-elevated)]',
          'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]',
          'transition-all duration-150 text-[13px] font-semibold',
        )}
        aria-label={label}
        aria-expanded={open}
      >
        <Share2 size={15} />
        {!compact && <span>{label}</span>}
      </button>

      {/* Dropdown */}
      {open && (
        <div
          className={cn(
            'absolute z-50 mt-2 py-1',
            'bg-[var(--color-surface-card)] border border-[var(--color-surface-border)]',
            'rounded-[var(--radius-lg)] shadow-lg min-w-[180px]',
            isAr ? 'right-0' : 'left-0',
          )}
          role="menu"
        >
          {items.map(item => (
            <a
              key={item.id}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className={cn(
                'flex items-center gap-3 px-4 py-2.5',
                'text-[13px] font-medium text-[var(--color-text-primary)]',
                'hover:bg-[var(--color-surface-elevated)] transition-colors',
              )}
              role="menuitem"
            >
              {item.icon}
              {item.label}
            </a>
          ))}

          {/* Divider */}
          <div className="border-t border-[var(--color-surface-border)] my-1" />

          {/* Copy link */}
          <button
            type="button"
            onClick={copyLink}
            className={cn(
              'flex items-center gap-3 px-4 py-2.5 w-full text-start',
              'text-[13px] font-medium text-[var(--color-text-primary)]',
              'hover:bg-[var(--color-surface-elevated)] transition-colors',
            )}
            role="menuitem"
          >
            {copied
              ? <Check size={16} className="text-[var(--color-success)]" />
              : <Copy size={16} className="text-[var(--color-text-subtle)]" />}
            {copied
              ? (isAr ? 'تم النسخ!' : 'Copié!')
              : (isAr ? 'نسخ الرابط' : 'Copier le lien')}
          </button>
        </div>
      )}
    </div>
  );
}
