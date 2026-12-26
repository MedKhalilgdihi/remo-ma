/**
 * CTAButton — Unified CTA button system for Remo.ma
 * ──────────────────────────────────────────────────
 * All conversion buttons in the app should use this.
 * Enforces consistent sizing, radius, typography, and interaction states.
 *
 * Variants:
 *   primary   — dark fill, main conversion action (Commander, Ajouter)
 *   ghost     — outlined, secondary action (Voir tout, En savoir plus)
 *   ghostDark — outlined on dark backgrounds
 *   pill      — compact pill with border (section CTAs)
 *   pillDark  — pill on dark backgrounds
 *   text      — minimal text link (inline CTAs)
 *
 * Can render as <button> or <a> (via href) or polymorphic via 'as'.
 */

import Link from '@/components/ui/ShopLink';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DS, type CTAVariant } from '@/lib/ds';

interface CTAButtonBaseProps {
  variant?:   CTAVariant;
  isRTL?:     boolean;
  icon?:      React.ReactNode;
  iconAfter?: boolean;
  className?: string;
  disabled?:  boolean;
  fullWidth?: boolean;
  children:   React.ReactNode;
}

interface CTAButtonLinkProps extends CTAButtonBaseProps {
  href:    string;
  onClick?: never;
  type?:   never;
}

interface CTAButtonActionProps extends CTAButtonBaseProps {
  href?:   never;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  type?:   'button' | 'submit' | 'reset';
}

type CTAButtonProps = CTAButtonLinkProps | CTAButtonActionProps;

export default function CTAButton({
  variant   = 'primary',
  isRTL     = false,
  icon,
  iconAfter = true,
  className,
  disabled,
  fullWidth,
  children,
  href,
  onClick,
  type = 'button',
}: CTAButtonProps) {
  const base = DS.cta[variant];
  const cls  = cn(
    base,
    fullWidth && 'w-full',
    disabled && 'opacity-40 pointer-events-none',
    isRTL && 'flex-row-reverse',
    className,
  );

  const inner = (
    <>
      {!iconAfter && icon}
      {children}
      {iconAfter && (icon ?? (
        variant !== 'primary' && variant !== 'atc'
          ? <ArrowRight size={12} strokeWidth={2.5} className={cn(isRTL && 'rotate-180')} />
          : null
      ))}
    </>
  );

  if (href) {
    return <Link href={href} className={cls}>{inner}</Link>;
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={cls}>
      {inner}
    </button>
  );
}

// ── Convenience "Voir tout" link ─────────────────────────────────────────────

interface ViewAllProps {
  href:      string;
  labelFr?:  string;
  labelAr?:  string;
  locale:    string;
  isRTL?:    boolean;
  surface?:  'light' | 'dark';
  className?: string;
}

export function ViewAllLink({
  href,
  labelFr = 'Voir tout',
  labelAr = 'عرض الكل',
  locale,
  isRTL   = false,
  surface = 'light',
  className,
}: ViewAllProps) {
  const isDark = surface === 'dark';
  return (
    <Link
      href={`/${locale}${href.startsWith('/') ? href : `/${href}`}`}
      className={cn(
        isDark ? DS.type.viewAllDark : DS.type.viewAll,
        isRTL && 'flex-row-reverse',
        className,
      )}
    >
      {isRTL ? labelAr : labelFr}
      <ArrowRight size={11} strokeWidth={2.5} className={cn(isRTL && 'rotate-180')} />
    </Link>
  );
}
