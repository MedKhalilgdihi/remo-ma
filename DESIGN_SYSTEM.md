# Remo.ma Design System

> **Version 2.0** — Post-consolidation reference. All tokens are implemented in `src/app/globals.css` and bridged to TypeScript via `src/lib/ds.ts`.

---

## 1. Design Principles

Remo.ma targets Moroccan mobile shoppers (28% on 3G). The visual language draws from three references:

| Influence | What we borrow |
|-----------|----------------|
| **Apple** | Whitespace, typographic precision, motion restraint |
| **Stripe** | Token consistency, surface hierarchy, trust signals |
| **Amazon** | Navigation clarity, product density, conversion flow |

**Core rules:**
- Every color, radius, and type size must reference a CSS custom property — no raw hex or px values in component JSX
- Mobile-first: 375px is the design canvas, not the fallback
- COD (cash on delivery) is the #1 trust signal — always visible in purchase flows
- Arabic (RTL) parity is mandatory — every layout must be tested in both directions

---

## 2. Color Tokens

All tokens live inside `@theme inline {}` in `src/app/globals.css`.

### Brand

| Token | Value | Usage |
|-------|-------|-------|
| `--color-primary` | `#E63946` | Main brand red — sale badges, error states |
| `--color-primary-light` | `#FF6B75` | Hover tint of primary |
| `--color-primary-dark` | `#C1121F` | Active/pressed state |
| `--color-secondary` | `#1D3557` | Deep navy — "New" badges, info tones |
| `--color-secondary-light` | `#457B9D` | Info indicators |
| `--color-accent` | `#C8935A` | Warm amber — editorial accents, used sparingly |

### CTA & Ink

| Token | Value | Usage |
|-------|-------|-------|
| `--color-cta` | `#0F0F0F` | Primary CTA button fill (intentionally NOT brand-red) |
| `--color-ink` | `#111118` | Deepest dark — hero / immersive sections |
| `--color-surface-dark` | `#111009` | Footer, announcement bar |
| `--color-surface-ink` | `#0D0F1A` | Cinematic dark sections |

### Surface

| Token | Value | Usage |
|-------|-------|-------|
| `--color-surface` | `#FFFFFF` | Default page / card background |
| `--color-surface-warm` | `#FAF9F7` | Luxury cream — alternating section bg |
| `--color-surface-alt` | `#F6F4F0` | Alternate section background |
| `--color-surface-muted` | `#F0EEE9` | Skeleton loaders, placeholder tint |
| `--color-surface-border` | `#E8E6E1` | Ghost divider — warm, not clinical |
| `--color-surface-hover` | `#F5F3EF` | Hover state for list items |
| `--color-bg` | `#FFFFFF` | Explicit page background |
| `--color-deal-bg` | `#F3EDE2` | Flash deals / warm promo section bg |
| `--section-bg-white` | `#FFFFFF` | SectionShell white tier |
| `--section-bg-warm` | `→ surface-warm` | SectionShell warm tier |
| `--section-bg-alt` | `→ surface-alt` | SectionShell alt tier |
| `--section-bg-dark` | `#0D0D0D` | SectionShell dark tier |
| `--section-bg-ink` | `#111118` | SectionShell ink tier |
| `--section-bg-deal` | `→ deal-bg` | SectionShell deal tier |

### Text

| Token | Value | Usage |
|-------|-------|-------|
| `--color-text-primary` | `#0F0F0F` | Body text, product titles |
| `--color-text-heading` | `#0D0F1A` | Section h2 headings — rich deep tone |
| `--color-text-secondary` | `#3A3A3A` | Supporting body copy |
| `--color-text-muted` | `#8C8680` | Labels, captions — warm grey |
| `--color-text-subtle` | `#B8B4AE` | Micro-labels, ghost text |
| `--color-text-inverse` | `#FFFFFF` | Text on dark surfaces |

### Semantic

| Token | Value | Usage |
|-------|-------|-------|
| `--color-success` | `#2D9A60` | COD icon, "added to cart" state |
| `--color-warning` | `#C8935A` | Restock alerts |
| `--color-error` | `#E63946` | Errors (= primary) |
| `--color-info` | `#457B9D` | Info states |
| `--color-gold` | `#F0A800` | Star ratings, premium badges |
| `--color-scarcity` | `#92690A` | Low-stock text — warm amber-brown |
| `--color-scarcity-bg` | `#FFF8EC` | Low-stock warning background |
| `--color-whatsapp` | `#25D366` | WhatsApp CTA button |
| `--color-whatsapp-dark` | `#1DA851` | WhatsApp CTA hover state |
| `--color-error-bg` | `#FFF0F0` | Error alert background |
| `--color-error-border` | `rgba(230,57,70,0.25)` | Error alert border |
| `--color-warning-bg` | `#FFFBEB` | Warning / COD notice background |
| `--color-warning-border` | `#FDE68A` | Warning notice border |
| `--color-info-bg` | `#F0F7FF` | Info notice background |
| `--color-info-border` | `#BFDBFE` | Info notice border |
| `--color-info-text` | `#1D4ED8` | Info notice text |

---

## 3. Border Radius System

A 7-step ladder. Never use raw `px` values or Tailwind named classes (`rounded-2xl`) in components.

| Token | Value | Class | Usage |
|-------|-------|-------|-------|
| `--radius-sm` | `6px` | `rounded-[var(--radius-sm)]` | Chips, micro-badges |
| `--radius-md` | `10px` | `rounded-[var(--radius-md)]` | Inputs, tags, inner elements |
| `--radius-card` | `14px` | `rounded-[var(--radius-card)]` | **Product cards** (the standard) |
| `--radius-lg` | `16px` | `rounded-[var(--radius-lg)]` | Section cards, image containers |
| `--radius-xl` | `24px` | `rounded-[var(--radius-xl)]` | Promo banners, editorial tiles |
| `--radius-2xl` | `28px` | `rounded-[var(--radius-2xl)]` | Hero overlays, full-bleed panels |
| `--radius-full` / `--radius-pill` | `9999px` | `rounded-full` | Pills, circle buttons |

**Critical rule:** ProductCard shell → `--radius-card` (14px). Image area inside the card → `--radius-lg` (16px) on top corners only.

---

## 4. Typography Scale

All section heading sizes are fluid (clamp). Never use raw `text-[Npx]` for headings in section components.

### Section Headings

| Token | Value | Usage |
|-------|-------|-------|
| `--text-section-xl` | `clamp(1.875rem, 4vw, 2.5rem)` | Hero, editorial, SocialProof h2 |
| `--text-section-lg` | `clamp(1.375rem, 2.8vw, 1.75rem)` | Standard section h2 |
| `--text-section-md` | `clamp(1.125rem, 2.2vw, 1.375rem)` | Sub-section, condensed h2 |
| `--text-section-sm` | `1rem` | Compact section headings, mobile fallback |

**SectionHeader variant mapping:**

| `variant` | Size token | Text color |
|-----------|-----------|------------|
| `'light'` (default) | `--text-section-lg` | `--color-text-heading` |
| `'dark'` | `--text-section-lg` | `white` |
| `'editorial'` | `--text-section-xl` | inherits |
| `'compact'` | `--text-section-sm` | inherits |

### Price Scale

| Token | Value | Usage |
|-------|-------|-------|
| `--text-price-xl` | `1.75rem` | PDP main price |
| `--text-price-lg` | `1.375rem` | Featured card price |
| `--text-price-md` | `1rem` | Rail card price |
| `--text-price-sm` | `0.8125rem` | Compact / list price |

### Product Name Scale

| Token | Value | Usage |
|-------|-------|-------|
| `--text-product-name-lg` | `0.875rem` | Standard rail card title |
| `--text-product-name-sm` | `0.75rem` | Compact / grid card title |

### CTA / UI Text

| Token | Value | Usage |
|-------|-------|-------|
| `--text-cta-lg` | `0.9375rem` | Primary CTA button |
| `--text-cta-md` | `0.875rem` | Secondary CTA |
| `--text-cta-sm` | `0.8125rem` | Pill / ghost CTA |
| `--text-badge` | `0.625rem` | Badge labels |
| `--text-label` | `0.6875rem` | Meta labels, eyebrows |
| `--text-meta` | `0.6875rem` | Timestamps, counts |

---

## 5. Section Spacing

Section vertical padding uses 4 tiers. Always use the CSS var — never hardcode `py-20` etc.

| Token | Value | Usage |
|-------|-------|-------|
| `--section-py-xl` | `5rem` (80px) | Hero, editorial, immersive sections |
| `--section-py-lg` | `3.5rem` (56px) | Standard commerce sections |
| `--section-py-md` | `2.5rem` (40px) | Compact sections (bars, strips) |
| `--section-py-sm` | `1.5rem` (24px) | Tight elements (trust bar, stats) |

Applied via `SectionShell` tiers:

| `tier` prop | Padding applied |
|-------------|----------------|
| `"base"` | `py-[var(--section-py-lg)]` |
| `"sm"` | `py-[var(--section-py-md)]` |
| `"xs"` | `py-[var(--section-py-sm)]` |
| `"dark"` | `py-[var(--section-py-xl)]` |

---

## 6. Motion System

Motion is defined in `src/lib/ds.ts` under `DS.motion`. The easing curve `[0.21, 0.47, 0.32, 0.98]` mimics Apple's spring — decelerates sharply, no bounce.

| Preset | Description | Duration |
|--------|-------------|----------|
| `DS.motion.fadeUp` | Opacity 0→1 + y 16→0 — section/card reveal | 550ms |
| `DS.motion.fadeIn` | Opacity 0→1 only — subtle surface reveals | 550ms |
| `DS.motion.pop` | Scale 0.88→1 + opacity — badges, chips | 550ms |
| `DS.motion.stagger(i)` | Delay by `i * 70ms` — staggered children | 480ms |
| `DS.motion.micro` | 180ms easeOut — hover, toggle states | 180ms |

### Interaction Durations

| Token | Value | Usage |
|-------|-------|-------|
| `--duration-instant` | `100ms` | Press / active states |
| `--duration-micro` | `150ms` | Icon, opacity micro-hover |
| `--duration-hover` | `200ms` | Border, shadow, scale on hover |
| `--duration-panel` | `300ms` | Drawers, dropdowns, modals |
| `--duration-fast` | `150ms` | Legacy alias |
| `--duration-base` | `220ms` | Legacy alias |
| `--duration-slow` | `350ms` | Legacy alias |

---

## 7. Component Primitives

### SectionShell (`src/components/ui/commerce/SectionShell.tsx`)

Wraps every homepage section. Applies spacing, background, ARIA landmark, and dir.

```tsx
<SectionShell tier="base" bg="white" label="Best-sellers" fullBleed>
  {children}
</SectionShell>
```

| prop | type | default |
|------|------|---------|
| `tier` | `"base" \| "sm" \| "dark" \| "xs"` | `"base"` |
| `bg` | `"white" \| "warm" \| "alt" \| "muted" \| "dark" \| "ink" \| "deal"` | `"white"` |
| `label` | `string` | required (ARIA) |
| `fullBleed` | `boolean` | `false` — removes container-remo padding |
| `dir` | `"ltr" \| "rtl"` | `"ltr"` |

### SectionHeader (`src/components/home/SectionHeader.tsx`)

Unified h2 block with optional tag chip, subtitle, and "Voir tout" link.

```tsx
<SectionHeader
  title="Meilleures ventes"
  tag="Classement"
  href="/fr/category/best-sellers"
  variant="light"
  isRTL={false}
/>
```

| prop | type | default |
|------|------|---------|
| `title` | `string` | required |
| `variant` | `"light" \| "dark" \| "editorial" \| "compact"` | `"light"` |
| `tag` | `string` | — |
| `subtitle` | `string` | — |
| `href` | `string` | — (hides link if absent) |
| `linkLabel` | `string` | `"Voir tout"` / `"عرض الكل"` |
| `align` | `"left" \| "center"` | `"left"` |
| `aside` | `ReactNode` | — |
| `isRTL` | `boolean` | `false` |

### DS.cta Presets

All buttons are built from `DS.cta.*` in `src/lib/ds.ts`:

| key | Description |
|-----|-------------|
| `DS.cta.primary` | 52px dark fill — main CTA |
| `DS.cta.ghost` | 46px outlined — secondary |
| `DS.cta.ghostDark` | 46px outlined on dark bg |
| `DS.cta.pill` | 38px pill outline — section footer CTA |
| `DS.cta.pillDark` | 38px pill on dark bg |
| `DS.cta.atc` | 36px compact add-to-cart |

### DS.card Presets

| key | Usage |
|-----|-------|
| `DS.card.base` | Standard product card shell |
| `DS.card.hover` | Add hover lift behavior to any card |
| `DS.card.interactive` | base + hover combined |
| `DS.card.editorial` | Large editorial tile (FeaturedGrid) |
| `DS.card.compact` | List-item surface |

---

## 8. Grid Systems

| `DS.grid.*` | Columns | Usage |
|-------------|---------|-------|
| `products` | 2 → 3 → 4 | Standard product grid |
| `editorial` | 1 → 2 | Hero + supporting split |
| `categories` | 3 → 6 | Category icon rail |
| `halves` | 1 → 2 | Balanced two-column layout |

---

## 9. Typography Classes (DS.type)

| key | Description |
|-----|-------------|
| `DS.type.eyebrow` | 10px uppercase tracking label (light bg) |
| `DS.type.eyebrowDark` | Same, on dark surface |
| `DS.type.h2` | Section heading (uses text-h2 alias) |
| `DS.type.h2Dark` | Section heading on dark surface |
| `DS.type.h3` | Sub-section heading |
| `DS.type.sub` | 13.5px muted body copy |
| `DS.type.subDark` | Same, on dark surface |
| `DS.type.viewAll` | "Voir tout" link — always same style |
| `DS.type.viewAllDark` | Same, on dark surface |
| `DS.type.body` | Standard body copy |
| `DS.type.caption` | Caption / micro-label |

---

## 10. Commerce-Specific Patterns

### COD (Paiement à la livraison)

The #1 Moroccan conversion signal. Rules:
- Always show COD in every purchase flow (PDP, MobileQuickBuy, cart, checkout)
- Icon: `Banknote` from lucide-react in `text-emerald-600`
- Text sourced from `TRUST.cod.*` in `src/lib/brand/voice.ts`
- Never conditionally hide based on product price

### Scarcity Signals

Low stock (≤5 units): use `--color-scarcity` + `--color-scarcity-bg`.

```tsx
// Low stock strip
<div className="px-3 py-2 rounded-[var(--radius-md)] bg-[var(--color-scarcity-bg)]">
  <span className="text-[11.5px] font-semibold text-[var(--color-scarcity)]">
    Plus que {stock} en stock
  </span>
</div>
```

### Price Display

Always use `formatPrice()` from `src/lib/utils.ts`. Never format MAD manually.

```tsx
<span className="text-[var(--text-price-md)] font-black text-[var(--color-text-primary)] tabular-nums">
  {formatPrice(product.price)}
</span>
{isOnSale && (
  <span className="text-[var(--text-price-sm)] text-[var(--color-text-subtle)] line-through tabular-nums">
    {formatPrice(product.originalPrice)}
  </span>
)}
```

### Trust Strip (3-icon row)

Used in MobileQuickBuy and DeliveryBlock. Text sourced from `src/lib/brand/voice.ts`.

```tsx
import { TRUST } from '@/lib/brand/voice';

const TRUST_SIGNALS = [
  { icon: Package,     fr: TRUST.cod.short.fr,      ar: TRUST.cod.short.ar },
  { icon: Truck,       fr: TRUST.delivery.short.fr,  ar: TRUST.delivery.short.ar },
  { icon: ShieldCheck, fr: TRUST.returns.short.fr,   ar: TRUST.returns.short.ar },
];
```

### RTL Support Rules

Every layout component must:
1. Accept `isRTL: boolean` prop
2. Apply `dir={isRTL ? 'rtl' : 'ltr'}` on the root element
3. Use `cn(isRTL && 'flex-row-reverse')` for horizontal flex layouts
4. Use `cn(isRTL && 'text-right')` for text alignment
5. Never hardcode `left-*` / `right-*` positioning — use conditional classes

---

## 11. File Architecture

```
src/
  app/
    globals.css              # All CSS custom properties (single source of truth)
  lib/
    ds.ts                    # TypeScript bridge — typed design constants
    brand/
      voice.ts               # All FR/AR commerce copy (TRUST, CTA, COPY)
    product/
      config.ts              # Delivery, COD, Moroccan city delivery windows
    trust/
      config.ts              # MOROCCAN_CITIES — for DeliveryBlock city picker
    performance/
      cache.ts               # unstable_cache wrappers with tags (ISR layer)
      prefetch.ts            # useProductPrefetch, useCheckoutPrefetch hooks
    ai/
      signals.ts             # Behavioral signal collection (localStorage)
      personalization.ts     # Product ranking by user profile
  components/
    home/
      SectionHeader.tsx      # Unified h2 component (variants: light/dark/editorial/compact)
    ui/
      commerce/
        SectionShell.tsx     # Section wrapper (spacing + bg + ARIA)
        PriceTag.tsx         # Price + original + discount display
        ScarcityBadge.tsx    # Low-stock warning strip
        TrustBadge.tsx       # Single trust icon+text row
        AddToCartButton.tsx  # Animated add-to-cart CTA
        LazySection.tsx      # Intersection-observer lazy mount
        QuantitySelector.tsx # +/- quantity input
  hooks/
    useNetworkQuality.ts     # Network-aware loading (3G detection)
    usePersonalization.ts    # usePersonalization, useProductDwell
```

---

## 12. Anti-Patterns (Do Not Do)

| ❌ Do not | ✅ Do instead |
|-----------|--------------|
| `text-[#E63946]` | `text-[var(--color-primary)]` |
| `bg-[#FAF9F7]` | `bg-[var(--color-surface-warm)]` |
| `rounded-2xl` | `rounded-[var(--radius-xl)]` |
| `rounded-[18px]` | `rounded-[var(--radius-lg)]` or `rounded-[var(--radius-card)]` |
| `text-[28px]` | `text-[var(--text-section-xl)]` |
| `py-20` on sections | `py-[var(--section-py-xl)]` |
| `duration-250` | `duration-[var(--duration-hover)]` |
| Raw `"2-4 jours"` strings | `TRUST.delivery.short.fr` from `voice.ts` |
| `localStorage` in artifacts | Use React state |
| Missing `dir` on RTL sections | Always set `dir={isRTL ? "rtl" : "ltr"}` |
| `Math.round(price) + " MAD"` | `formatPrice(price)` |

---

---

## 13. Acceptable Exceptions (by-design hardcoded values)

These are intentionally NOT tokenized. Document them here so future developers don't try to "fix" them.

| Location | Values | Reason |
|----------|--------|--------|
| `CommerceUniverses.tsx` category map | Per-category gradient hex | Each category has unique brand gradient: tech=blue, fashion=purple, etc. |
| `CategoryIconsRail.tsx` gradients | 6 gradient strings | Decorative icon backgrounds, intentionally diverse |
| `HeroSection.tsx` slide backgrounds | 3 gradient strings | Hero slides have unique per-slide moods |
| `PromoBanners.tsx` gradient array | 4 gradient strings | Promo banner themes, not reusable tokens |
| `SubcategoriesStrip.tsx` color palette | 12 semantic color sets | Category pill accents — intentional color diversity |
| `ReviewsSection.tsx` / `SocialProofSection.tsx` avatar colors | 6 unique colors | Avatar initials need visual differentiation |
| `PurchaseToast.tsx` live order colors | 10+ unique colors | Social proof feed diversity |
| `app/layout.tsx` themeColor | `#E63946` literal | Browser meta tag requires a literal hex value |
| `lib/commerce/merchandising/*.ts` | Urgency/trust badge colors | Data config objects — converted to CSS via style prop at runtime |
| SVG `fill` attributes in static SVGs | Literal hex in SVG | Some SVG fills are inside static SVG elements where CSS vars may not apply |

*Last updated: 2026-05-24 — Pass 2 (production pre-deployment)*
