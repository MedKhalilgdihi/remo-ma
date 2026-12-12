/**
 * TrustBadge — Reusable trust signal for Remo.ma
 * ─────────────────────────────────────────────────
 * Used inline in sections, checkout sidebar, product pages.
 * Eliminates ad-hoc trust signals duplicated everywhere.
 *
 * Presets:
 *   cod       — Paiement à la livraison
 *   shipping  — Livraison rapide
 *   secure    — Site sécurisé (HTTPS; cash on delivery is the only payment method)
 *   returns   — Retour facile
 *   guarantee — Qualité garantie
 *   support   — Support client
 */

import { Truck, ShieldCheck, RotateCcw, BadgeCheck, Headphones, Banknote } from 'lucide-react';
import { cn } from '@/lib/utils';

type TrustPreset = 'cod' | 'shipping' | 'secure' | 'returns' | 'guarantee' | 'support';

interface TrustBadgeProps {
  preset:      TrustPreset;
  isRTL?:      boolean;
  surface?:    'light' | 'dark';
  /** Show only the icon (compact mode) */
  iconOnly?:   boolean;
  size?:       'sm' | 'md';
  className?:  string;
}

const PRESETS: Record<TrustPreset, {
  Icon: React.ElementType;
  labelFr: string;
  labelAr: string;
  color:   string;
}> = {
  cod:       { Icon: Banknote,     labelFr: 'Paiement à la livraison', labelAr: 'الدفع عند الاستلام', color: 'var(--color-success)' },
  shipping:  { Icon: Truck,        labelFr: 'Livraison rapide',        labelAr: 'توصيل سريع',          color: 'var(--color-secondary-light)' },
  secure:    { Icon: ShieldCheck,  labelFr: 'Site sécurisé',           labelAr: 'موقع آمن',            color: 'var(--color-success)' },
  returns:   { Icon: RotateCcw,    labelFr: 'Retour facile',           labelAr: 'إرجاع سهل',           color: '#8B5CF6' },
  guarantee: { Icon: BadgeCheck,   labelFr: 'Qualité garantie',        labelAr: 'جودة مضمونة',         color: 'var(--color-accent)' },
  support:   { Icon: Headphones,   labelFr: 'Support client',          labelAr: 'دعم العملاء',         color: 'var(--color-secondary-light)' },
};

export default function TrustBadge({
  preset,
  isRTL   = false,
  surface = 'light',
  iconOnly = false,
  size    = 'sm',
  className,
}: TrustBadgeProps) {
  const { Icon, labelFr, labelAr, color } = PRESETS[preset];
  const label = isRTL ? labelAr : labelFr;
  const isDark = surface === 'dark';
  const iconSize = size === 'sm' ? 13 : 15;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5',
        size === 'sm' ? 'text-[11.5px]' : 'text-[13px]',
        'font-medium',
        isDark ? 'text-white/60' : 'text-[var(--color-text-muted)]',
        isRTL && 'flex-row-reverse',
        className,
      )}
    >
      <Icon
        size={iconSize}
        strokeWidth={1.75}
        style={{ color, flexShrink: 0 }}
      />
      {!iconOnly && label}
    </span>
  );
}

// ── TrustRow: horizontal set of badges ───────────────────────────────────────

interface TrustRowProps {
  presets:    TrustPreset[];
  isRTL?:     boolean;
  surface?:   'light' | 'dark';
  size?:      'sm' | 'md';
  className?: string;
}

export function TrustRow({ presets, isRTL, surface, size, className }: TrustRowProps) {
  return (
    <div className={cn(
      'flex items-center flex-wrap gap-4',
      isRTL && 'flex-row-reverse',
      className,
    )}>
      {presets.map(p => (
        <TrustBadge key={p} preset={p} isRTL={isRTL} surface={surface} size={size} />
      ))}
    </div>
  );
}
