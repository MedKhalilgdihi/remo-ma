/**
 * WhatsAppWidget — Enhanced WhatsApp support CTA.
 *
 * Morocco context: 95 %+ WhatsApp penetration.
 * A human-feeling agent card (avatar, name, online dot) converts
 * far better than a generic "Contact us" link.
 *
 * Psychology:
 *  - Green pulsing online dot = immediate human availability
 *  - Clear support availability = low commitment, high trust
 *  - Personal avatar initial = there's a real person there
 */
'use client';

import { cn } from '@/lib/utils';
import { WHATSAPP_AGENT } from '@/lib/trust/config';
import { getPublicWhatsAppNumber } from '@/lib/geo/facts';
import { ChevronRight } from 'lucide-react';

// ── WhatsApp SVG ──────────────────────────────────────────────────────────────
function WhatsAppIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="#25D366" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
      <path d="M12 0C5.373 0 0 5.373 0 12c0 2.122.554 4.116 1.523 5.845L.057 23.928a.5.5 0 0 0 .615.612l6.189-1.622A11.94 11.94 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22a9.94 9.94 0 0 1-5.065-1.381l-.363-.215-3.773.989.999-3.662-.234-.374A9.944 9.944 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
    </svg>
  );
}

interface WhatsAppWidgetProps {
  isRTL?:        boolean;
  productName?:  string;
  productUrl?:   string;
  className?:    string;
}

function buildWaUrl(number: string, productName?: string, productUrl?: string, isRTL?: boolean): string {
  const base = `https://wa.me/${number}`;
  if (!productName) return base;
  const msg = isRTL
    ? `مرحباً Remo.ma، أنا مهتم بالمنتج: *${productName}* ${productUrl ?? ''} — هل يمكنكم مساعدتي؟`
    : `Bonjour Remo.ma, je suis intéressé(e) par : *${productName}* ${productUrl ?? ''} — pouvez-vous m’aider ?`;
  return `${base}?text=${encodeURIComponent(msg)}`;
}

export default function WhatsAppWidget({
  isRTL      = false,
  productName,
  productUrl,
  className,
}: WhatsAppWidgetProps) {
  // Rendered only with a real number (NEXT_PUBLIC_WHATSAPP_NUMBER): the old
  // placeholder 212600000000 sent customers to a number nobody reads.
  const number = getPublicWhatsAppNumber();
  if (!number) return null;

  const waUrl = buildWaUrl(number, productName, productUrl, isRTL);
  const agent = WHATSAPP_AGENT;

  return (
    <a
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      dir={isRTL ? 'rtl' : 'ltr'}
      className={cn(
        'group flex items-center gap-3',
        'px-4 py-3.5 rounded-[var(--radius-lg)]',
        'border border-[#25D366]/25',
        'bg-gradient-to-r from-[#25D366]/6 to-[#128C7E]/4',
        'hover:border-[#25D366]/50 hover:from-[#25D366]/10 hover:to-[#128C7E]/8',
        'transition-all duration-200',
        'active:scale-[0.98]',
        className,
      )}
    >
      {/* Agent avatar */}
      <div className="relative flex-none">
        <div className="w-10 h-10 rounded-full bg-[#25D366] flex items-center justify-center">
          <WhatsAppIcon size={20} />
        </div>
        {/* Online status dot */}
        <span
          className="absolute -bottom-[1px] -right-[1px] w-[12px] h-[12px] rounded-full bg-emerald-400 border-2 border-white"
          aria-hidden="true"
        >
          {/* Pulse ring */}
          <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-60" />
        </span>
      </div>

      {/* Agent info */}
      <div className="flex-1 min-w-0">
        <div className={cn('flex items-center gap-1.5', isRTL && 'flex-row-reverse')}>
          <p className="text-[13px] font-bold text-[#075E54] leading-none">
            {isRTL ? agent.nameAr : agent.nameFr}
          </p>
          <span className="text-[10px] font-medium text-emerald-600 leading-none">
            {isRTL ? agent.roleAr : agent.roleFr}
          </span>
        </div>
        <p className="text-[11.5px] text-[var(--color-text-muted)] mt-1 leading-none">
          {isRTL ? agent.responseAr : agent.responseFr}
        </p>
      </div>

      {/* Arrow */}
      <ChevronRight
        size={15}
        strokeWidth={2}
        className={cn(
          'flex-none text-[#25D366]',
          'group-hover:translate-x-0.5 transition-transform duration-150',
          isRTL && 'rotate-180 group-hover:-translate-x-0.5 group-hover:translate-x-0',
        )}
        aria-hidden="true"
      />
    </a>
  );
}
