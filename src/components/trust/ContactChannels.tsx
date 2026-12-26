/**
 * ContactChannels — Server Component
 *
 * The ways to reach Remo.ma, from lib/geo/facts.ts only: e-mail, WhatsApp
 * (the shop's number), and the city named by
 * the owner ("basée à Rabat"). No phone, street address or opening hours are
 * shown because the owner has not published any.
 *
 * Used by /[locale]/contact and the contact section of /[locale]/a-propos.
 */

import { STORE_IDENTITY, formatWhatsAppNumber, getPublicWhatsAppNumber } from '@/lib/geo/facts';

interface Channel {
  icon:    string;
  titleFr: string;
  titleAr: string;
  value:   string;
  valueAr?: string;
  href:    string | null;
  external?: boolean;
}

export function getContactChannels(): Channel[] {
  const whatsapp = getPublicWhatsAppNumber();
  return [
    ...(whatsapp
      ? [{
          icon:     '💬',
          titleFr:  'WhatsApp',
          titleAr:  'واتساب',
          value:    formatWhatsAppNumber(whatsapp),
          href:     `https://wa.me/${whatsapp}`,
          external: true,
        }]
      : []),
    {
      icon:    '📧',
      titleFr: 'E-mail',
      titleAr: 'البريد الإلكتروني',
      value:   STORE_IDENTITY.email,
      href:    `mailto:${STORE_IDENTITY.email}`,
    },
    {
      icon:    '📍',
      titleFr: 'Ville',
      titleAr: 'المدينة',
      value:   'Rabat, Maroc',
      valueAr: 'الرباط، المغرب',
      href:    null,
    },
  ];
}

export default function ContactChannels({ locale }: { locale: string }) {
  const isAr = locale === 'ar';
  return (
    <ul className="grid sm:grid-cols-3 gap-4" role="list">
      {getContactChannels().map(c => {
        const value = isAr && c.valueAr ? c.valueAr : c.value;
        return (
          <li
            key={c.titleFr}
            className="flex items-start gap-3 p-4 rounded-[var(--radius-lg)] bg-[var(--color-surface-card)] border border-[var(--color-surface-border)]"
          >
            <span className="text-[22px]" aria-hidden="true">{c.icon}</span>
            <div className="min-w-0">
              <p className="text-[12px] font-bold text-[var(--color-text-subtle)] mb-0.5">
                {isAr ? c.titleAr : c.titleFr}
              </p>
              {c.href ? (
                <a
                  href={c.href}
                  dir="ltr"
                  className="text-[14px] font-semibold text-[var(--color-primary)] hover:underline break-all"
                  {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  {value}
                </a>
              ) : (
                <p className="text-[14px] font-semibold text-[var(--color-text-primary)]">{value}</p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
