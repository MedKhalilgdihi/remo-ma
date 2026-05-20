/**
 * SecurePaymentBlock — Payment methods + SSL security reassurance.
 *
 * Shows: COD badge, Visa, Mastercard, CMI (Moroccan local gateway), Cash Plus.
 * CMI = Centre Monétique Interbancaire — the Moroccan interbank certification
 * body. Displaying CMI is a strong local trust signal.
 */
import { Shield, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';

// ── Payment method icons (inline SVG to avoid external requests) ──────────────

function VisaIcon({ className }: { className?: string }) {
  return (
    <div className={cn(
      'inline-flex items-center justify-center',
      'h-[22px] px-2 rounded-[4px]',
      'bg-[#1A1F71] text-white',
      'font-black text-[10px] tracking-[-0.02em] leading-none',
      className,
    )}>
      VISA
    </div>
  );
}

function MastercardIcon({ className }: { className?: string }) {
  return (
    <div className={cn('inline-flex items-center gap-0', 'h-[22px]', className)}>
      <div className="w-[15px] h-[15px] rounded-full bg-[#EB001B] opacity-90" />
      <div className="w-[15px] h-[15px] rounded-full bg-[#F79E1B] -ml-[7px] opacity-90" />
    </div>
  );
}

function CMIIcon({ className }: { className?: string }) {
  return (
    <div className={cn(
      'inline-flex items-center justify-center',
      'h-[22px] px-2 rounded-[4px]',
      'bg-[#004B93] text-white',
      'font-bold text-[9.5px] tracking-wide leading-none',
      className,
    )}>
      CMI
    </div>
  );
}

function CODBadge({ isRTL, className }: { isRTL: boolean; className?: string }) {
  return (
    <div className={cn(
      'inline-flex items-center gap-1 h-[22px] px-2 rounded-[4px]',
      'bg-emerald-600 text-white',
      'font-semibold text-[9.5px] leading-none',
      className,
    )}>
      {isRTL ? 'الدفع عند الاستلام' : 'Paiement livraison'}
    </div>
  );
}

function CashPlusIcon({ className }: { className?: string }) {
  return (
    <div className={cn(
      'inline-flex items-center justify-center',
      'h-[22px] px-2 rounded-[4px]',
      'bg-[#E8650A] text-white',
      'font-bold text-[9px] leading-none',
      className,
    )}>
      CASH+
    </div>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────

interface SecurePaymentBlockProps {
  isRTL?:     boolean;
  className?: string;
}

export default function SecurePaymentBlock({
  isRTL   = false,
  className,
}: SecurePaymentBlockProps) {
  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className={cn('space-y-3', className)}
    >
      {/* Payment methods row */}
      <div className={cn('flex flex-wrap items-center gap-2', isRTL && 'flex-row-reverse')}>
        <CODBadge isRTL={isRTL} />
        <VisaIcon />
        <MastercardIcon />
        <CMIIcon />
        <CashPlusIcon />
      </div>

      {/* SSL security line */}
      <div className={cn('flex items-center gap-1.5', isRTL && 'flex-row-reverse')}>
        <Lock size={11} strokeWidth={2} className="flex-none text-[var(--color-text-muted)]" aria-hidden="true" />
        <p className="text-[10.5px] text-[var(--color-text-muted)] leading-none">
          {isRTL
            ? 'مدفوعاتك مشفرة بتقنية SSL 256-bit — بياناتك لا تمر أبدًا عبر خوادمنا'
            : 'Paiements chiffrés SSL 256-bit — vos données ne transitent jamais par nos serveurs'}
        </p>
      </div>
    </div>
  );
}
