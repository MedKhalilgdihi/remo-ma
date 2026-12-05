/**
 * Remo.ma — Unified Commerce Design System
 * ─────────────────────────────────────────────────────────────────────────────
 * Single source of truth for all design tokens used in TypeScript/TSX.
 * CSS variables live in globals.css; this file bridges them into typed constants
 * for motion, layout, typography, and commerce-specific patterns.
 *
 * Usage:
 *   import { DS } from '@/lib/ds';
 *   <motion.div {...DS.motion.fadeUp} transition={DS.motion.transition}>
 *   <section className={DS.cx(DS.section.base, DS.bg.white)}>
 * ─────────────────────────────────────────────────────────────────────────────
 */

// ── Motion ────────────────────────────────────────────────────────────────────
// One animation language across the entire site. Apple-like: fast, purposeful.

const EASE_OUT = [0.21, 0.47, 0.32, 0.98] as const;

export const DS = {

  // ── cx utility ───────────────────────────────────────────────────────────
  /** Join class strings, filtering falsy values. Drop-in for cn() for static cases. */
  cx: (...classes: (string | false | null | undefined)[]): string =>
    classes.filter(Boolean).join(' '),

  // ── Motion ───────────────────────────────────────────────────────────────
  motion: {
    /** Standard section/card reveal — opacity + subtle y lift */
    fadeUp: {
      initial:   { opacity: 0, y: 16 },
      whileInView: { opacity: 1, y: 0 },
      viewport:  { once: true, amount: 0.1 },
    },
    /** Subtle horizontal slide for sidebars, drawers, RTL-safe */
    fadeIn: {
      initial:   { opacity: 0 },
      whileInView: { opacity: 1 },
      viewport:  { once: true, amount: 0.1 },
    },
    /** Scale-in for badges, chips, small elements */
    pop: {
      initial:   { opacity: 0, scale: 0.88 },
      whileInView: { opacity: 1, scale: 1 },
      viewport:  { once: true },
    },
    /** Shared transition — use with any of the above */
    transition: {
      duration: 0.55,
      ease: EASE_OUT,
    },
    /** Staggered children: pass index → delay override */
    stagger: (i: number, base = 0.07) => ({
      transition: { duration: 0.48, ease: EASE_OUT, delay: i * base },
    }),
    /** Fast micro-transition for hover states, toggles */
    micro: { duration: 0.18, ease: 'easeOut' },
  },

  // ── Section spacing tiers ────────────────────────────────────────────────
  // Maps to .section-remo / .section-remo-sm / .section-remo-dark in globals.css
  section: {
    /** Standard product/content section — 56→80→96px */
    base: 'section-remo',
    /** Compact rail / category row — 40→56→64px */
    sm:   'section-remo-sm',
    /** Immersive dark/hero block — 72→96→112px */
    dark: 'section-remo-dark',
    /** Micro section — trust bars, announcement rows */
    xs:   'py-5 sm:py-7',
  },

  // ── Section backgrounds ──────────────────────────────────────────────────
  bg: {
    white: 'bg-white',
    warm:  'bg-[var(--color-surface-warm)]',
    alt:   'bg-[var(--color-surface-alt)]',
    muted: 'bg-[var(--color-surface-muted)]',
    dark:  'bg-[#0D0D0D]',
    ink:   'bg-[#111118]',   // deeper dark for hero-like blocks
    deal:  'bg-[var(--color-deal-bg)]',
  },

  // ── Typography ────────────────────────────────────────────────────────────
  type: {
    /** Section eyebrow — always 10px, uppercase, wide tracking */
    eyebrow:  'text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-subtle)] leading-none',
    /** Section eyebrow — dark-surface variant */
    eyebrowDark: 'text-[10px] font-semibold uppercase tracking-[0.12em] text-white/35 leading-none',
    /** Section h2 — uses clamp scale from globals.css */
    h2:       'text-h2 font-black text-[var(--color-text-primary)] tracking-[-0.025em]',
    /** Section h2 — dark-surface variant */
    h2Dark:   'text-h2 font-black text-white tracking-[-0.025em]',
    /** Section h3 */
    h3:       'text-h3 font-bold text-[var(--color-text-primary)] tracking-[-0.018em]',
    /** Section subtitle / description copy */
    sub:      'text-[13.5px] text-[var(--color-text-muted)] leading-relaxed',
    subDark:  'text-[13.5px] text-white/45 leading-relaxed',
    /** "Voir tout" / "عرض الكل" link — always same style */
    viewAll:  'text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] inline-flex items-center gap-1.5 transition-colors duration-200 shrink-0 whitespace-nowrap',
    viewAllDark: 'text-[11px] font-semibold uppercase tracking-[0.08em] text-white/40 hover:text-white/80 inline-flex items-center gap-1.5 transition-colors duration-200 shrink-0 whitespace-nowrap',
    /** Body copy */
    body:     'text-body text-[var(--color-text-secondary)]',
    caption:  'text-caption text-[var(--color-text-muted)]',
  },

  // ── Card / surface ────────────────────────────────────────────────────────
  card: {
    /** Standard product card container */
    base:    'bg-white rounded-[var(--radius-card)] overflow-hidden border border-[var(--color-surface-border)]',
    /** Card hover lift — apply to the interactive wrapper */
    hover:   'transition-all duration-[280ms] ease-out hover:-translate-y-[2px] hover:shadow-[var(--shadow-lifted)]',
    /** Card with built-in hover */
    interactive: 'bg-white rounded-[var(--radius-card)] overflow-hidden border border-[var(--color-surface-border)] transition-all duration-[280ms] ease-out hover:-translate-y-[2px] hover:shadow-[var(--shadow-lifted)]',
    /** Editorial large tile — FeaturedGrid, spotlight sections */
    editorial: 'rounded-[18px] overflow-hidden bg-[var(--color-surface-muted)]',
    /** Compact list-item surface */
    compact:  'bg-white rounded-[12px] border border-[var(--color-surface-border)] p-4',
  },

  // ── CTA buttons ───────────────────────────────────────────────────────────
  cta: {
    /** Primary — dark fill, main conversion action */
    primary:  'inline-flex items-center justify-center gap-2.5 h-[52px] px-7 rounded-[14px] bg-[var(--color-text-primary)] text-white text-[14px] font-bold tracking-[-0.01em] cursor-pointer transition-opacity duration-150 hover:opacity-90 active:scale-[0.98]',
    /** Ghost — outlined, secondary action */
    ghost:    'inline-flex items-center justify-center gap-2 h-[46px] px-6 rounded-[14px] border border-[var(--color-surface-border)] text-[var(--color-text-primary)] text-[13.5px] font-semibold cursor-pointer transition-colors duration-150 hover:bg-[var(--color-surface-muted)] active:scale-[0.98]',
    /** Ghost dark-surface variant */
    ghostDark: 'inline-flex items-center justify-center gap-2 h-[46px] px-6 rounded-[14px] border border-white/15 text-white text-[13.5px] font-semibold cursor-pointer transition-colors duration-150 hover:bg-white/10 active:scale-[0.98]',
    /** Pill outline — compact section CTAs */
    pill:     'inline-flex items-center justify-center gap-2 h-[38px] px-5 rounded-full border-2 border-[var(--color-text-primary)] text-[var(--color-text-primary)] text-[11.5px] font-bold uppercase tracking-[0.07em] cursor-pointer transition-all duration-200 hover:bg-[var(--color-text-primary)] hover:text-white active:scale-[0.98]',
    /** Pill dark variant */
    pillDark: 'inline-flex items-center justify-center gap-2 h-[38px] px-5 rounded-full border-2 border-white/30 text-white text-[11.5px] font-bold uppercase tracking-[0.07em] cursor-pointer transition-all duration-200 hover:bg-white/10 active:scale-[0.98]',
    /** Micro add-to-cart — used in product tiles */
    atc:      'inline-flex items-center justify-center gap-1.5 h-[36px] px-4 rounded-[10px] bg-[var(--color-text-primary)] text-white text-[11.5px] font-semibold cursor-pointer transition-colors duration-150 hover:bg-[#1a1a1a] active:scale-[0.97]',
  },

  // ── Badges ────────────────────────────────────────────────────────────────
  badge: {
    discount: 'inline-flex items-center px-2 py-0.5 rounded-full text-[9.5px] font-bold text-white bg-black/50 backdrop-blur-[8px] leading-none',
    sale:     'inline-flex items-center px-2 py-0.5 rounded-full text-[9.5px] font-bold text-white bg-[var(--color-error)] leading-none',
    new:      'inline-flex items-center px-2 py-0.5 rounded-full text-[9.5px] font-bold text-white bg-[var(--color-secondary)] leading-none',
    trust:    'inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--color-text-muted)]',
  },

  // ── Section heading layout ────────────────────────────────────────────────
  // The universal header row pattern:
  // [eyebrow + title + sub]    [Voir tout →]
  heading: {
    /** Space below the heading block before content */
    gap:    'mb-8 sm:mb-10',
    gapSm:  'mb-5 sm:mb-7',
  },

  // ── Grid systems ─────────────────────────────────────────────────────────
  grid: {
    /** 2-col mobile, 4-col desktop — standard product grid */
    products:  'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4',
    /** 1 hero + 2 supporting — editorial asymmetric */
    editorial: 'grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6',
    /** 3-col categories */
    categories: 'grid grid-cols-3 sm:grid-cols-6 gap-3 sm:gap-4',
    /** 2-col balanced */
    halves:    'grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8',
  },

  // ── Dividers / separators ─────────────────────────────────────────────────
  divider: {
    base: 'h-px w-full bg-[var(--color-surface-border)]',
    dark: 'h-px w-full bg-white/10',
  },

} as const;

// ── Type exports for component prop contracts ─────────────────────────────────

export type SectionTier   = 'base' | 'sm' | 'dark' | 'xs';
export type SectionBg     = 'white' | 'warm' | 'alt' | 'muted' | 'dark' | 'ink' | 'deal';
export type CTAVariant    = 'primary' | 'ghost' | 'ghostDark' | 'pill' | 'pillDark' | 'atc';
export type HeadingSize   = 'h2' | 'h3';
