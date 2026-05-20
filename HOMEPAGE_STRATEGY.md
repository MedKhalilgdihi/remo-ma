# Remo.ma — Homepage UX Strategy
### Senior Conversion Design Brief
*Think Apple clarity × Amazon depth × Moroccan mobile psychology*

---

## 1. STRATEGIC NORTH STAR

The Remo.ma homepage has one job: **make the user feel they've arrived somewhere worth staying.**

Not a catalogue. Not a marketplace. A curated, premium destination that *pulls* users deeper with every scroll. Every section must answer one question: *"What do I show the user next to keep them moving toward a purchase?"*

The enemy is the generic ecommerce homepage — the one with a full-width banner, 3 feature icons, a grid of products, and a footer. That homepage works for nobody. We're building a **scroll story** — a sequence of stimuli, emotions, and decisions that guides the user from "just browsing" to "I need this."

---

## 2. UNDERSTANDING THE MOROCCAN MOBILE USER

Before touching layout, we must understand who's actually using this on their phone.

**Behavioral profile:**
- 80%+ traffic from smartphones (often mid-range Android)
- WhatsApp-native UI expectations: card-based, fast, thumb-friendly
- Short attention spans + high scroll velocity (fast scanners, not readers)
- Price-conscious but **aspirational** — they want premium, they're just careful
- Deep trust deficit with online shopping — COD (cash on delivery) is expected
- Social proof is disproportionately powerful ("50,000 clients satisfaits" > any copywriting)
- French-Arabic code-switching is normal — don't force a single language identity

**Psychological states entering the homepage:**
1. **Discovery mode** — "Let me see what's here" (no specific intent)
2. **Deal hunting** — "Show me what's cheap/on sale"
3. **Category browsing** — "I need something in electronics/beauty/etc"
4. **Validation mode** — "Is this site trustworthy enough to buy from?"

A great homepage serves all four simultaneously by layering trust, deals, and discovery into a single cohesive experience.

---

## 3. THE SECTION ORDER — CONVERSION ARCHITECTURE

The homepage is a **funnel disguised as a feed.** Each section has a psychological purpose.

```
ABOVE THE FOLD
─────────────────────────────────────────────────────────
[1] Announcement Bar          → URGENCY + THRESHOLD
[2] Header                    → NAVIGATION + SEARCH + CART
[3] Hero Section              → EMOTION + IDENTITY + CTA

TRUST GATE (within first scroll)
─────────────────────────────────────────────────────────
[4] Trust Pillars Bar         → PERMISSION TO SHOP

DISCOVERY ENGINE
─────────────────────────────────────────────────────────
[5] Category Discovery Rail   → ORIENTATION + EXPLORATION
[6] Flash Deals Strip         → URGENCY + FOMO + PRICE ANCHOR
[7] New Arrivals              → NOVELTY + CURIOSITY

SOCIAL PROOF LAYER
─────────────────────────────────────────────────────────
[8] Best Sellers              → SAFETY IN NUMBERS
[9] Editorial Spotlight       → PREMIUM POSITIONING
[10] Customer Proof           → TRUST DEEPENING

RETENTION MECHANICS
─────────────────────────────────────────────────────────
[11] Brand Values Section     → EMOTIONAL LOYALTY
[12] Footer                   → UTILITIES + NEWSLETTER
```

**Why this order works:**

The user enters skeptical. The Hero emotionally captures them. Trust Pillars give permission. Categories orient. Flash Deals create urgency. New Arrivals reward curiosity. Best Sellers reassure. By the time they reach Best Sellers, they're already in *purchase psychology* — social proof pushes them over the edge. Editorial and Customer Proof deepen the relationship for those still browsing. The Brand Values section captures those who needed to understand "who is this company?" before buying.

---

## 4. HERO SECTION — THE EMOTIONAL HOOK

The hero has 3 seconds to answer: *"Is this worth my time?"*

**Concept: The Living Offer Hero**

Not a static banner. Not a 5-slide carousel (carousels are attention diffusers — users ignore after slide 1). Instead: a **single, high-impact full-bleed hero** with a subtle ambient animation — a lifestyle image that breathes, a text reveal, one primary CTA.

**Mobile layout (priority):**
```
┌─────────────────────────────────┐
│  [Lifestyle full-bleed image]   │ ← 65vh, object-fit: cover
│                                 │   Subtle parallax on scroll
│  ┌─────────────────────────┐   │
│  │  🏷 Livraison rapide    │   │ ← Small pill badge (trust)
│  │                         │   │
│  │  Tout ce dont vous      │   │ ← H1, bold, 2 lines max
│  │  avez besoin,           │   │
│  │  livré chez vous.       │   │
│  │                         │   │
│  │  Des milliers de        │   │ ← Subtitle, 1 line
│  │  produits. 2-4 jours.   │   │
│  │                         │   │
│  │  [Découvrir →]          │   │ ← Primary CTA pill button
│  │  [Voir les offres]      │   │ ← Secondary ghost button
│  └─────────────────────────┘   │
└─────────────────────────────────┘
```

**Image strategy:** No product shots in the hero. **Lifestyle imagery only.** Happy Moroccan family receiving a delivery, a modern home interior, a confident woman with a beautiful accessory. Emotion over catalogue. The products come later — the hero sells the *feeling* of shopping at Remo.ma.

**Typography approach:** Large, confident, short. 3-4 words per line maximum. The headline should read in under 1 second. Weight: 800. Tracking: tight. Color: white on dark image overlay.

**Animation:** Text animates in with a fade-up, staggered by line (Framer Motion). Image has a subtle scale-up on page load (1.05 → 1.0 over 1.2s). Creates a "cinematic entrance" that signals premium quality instantly.

**Above-the-fold search bar (optional variant):** Instead of lifestyle image, a centered search bar with category pills below — Amazon-style. Test both. My recommendation: lifestyle hero for brand-building phase, search-focused once product catalog is large.

---

## 5. TRUST PILLARS — THE PERMISSION BAR

**Position:** Immediately below the hero. This is critical and almost universally skipped by Moroccan e-commerce sites.

**Purpose:** The trust deficit is real. Users need 4 questions answered before they're willing to browse with purchase intent:
1. Will it actually be delivered? (→ Livraison rapide, partout au Maroc)
2. Can I pay cash? (→ Paiement à la livraison disponible)
3. What if I don't like it? (→ Retour gratuit 30 jours)
4. Who do I call if there's a problem? (→ Support client 6j/7)

**Design:** Horizontal strip on mobile (scroll-snap), 4 tiles on desktop. Each: icon + headline + one line of copy. Background white. Thin border. No excessive decoration. Confidence comes from simplicity.

**Psychological note:** Placing this *above* the product sections means users have already received permission to engage before seeing prices. This increases the time they spend with each product.

---

## 6. CATEGORY DISCOVERY RAIL

**Purpose:** Orientation. Users who don't know what to search for need to self-sort into a journey.

**Mobile-first design:**
- **Horizontal scroll rail** — the single most important mobile pattern for category navigation
- 8 categories visible, 3 fully visible on first render, edge of 4th peeking (affordance to scroll)
- Each tile: large icon/emoji or lifestyle photo, category name below, subtle background color per category
- No text truncation — category names must be readable at a glance

**Visual hierarchy strategy:**
- One "featured" category gets a double-width card (2x the other tiles)
- Featured category rotates based on season/campaign (Eid → Cadeaux, summer → Beauté, etc.)
- This creates visual rhythm and prevents the rail from feeling uniform/generic

**Discovery psychology:** The horizontal rail is addictive — users naturally want to see what's at the end. The peeking edge of the last visible tile is a powerful scroll invitation.

---

## 7. FLASH DEALS — THE URGENCY ENGINE

**Purpose:** FOMO activation. Convert "just browsing" into "I need to decide now."

**Design concept: The Countdown Strip**
```
┌─────────────────────────────────┐
│  ⚡ Ventes Flash               │
│  Expire dans  [02] : [34] : [07]│
│                                 │
│  [Product] [Product] [Product] ▶│ ← Horizontal scroll
└─────────────────────────────────┘
```

**Key elements:**
- Live countdown timer (server-synced, resets at midnight or every 6h)
- "X% sold" progress bar on each product card (social proof + urgency)
- Discount badge prominent (−35%, not "save 50 DH" — percentage feels bigger)
- Maximum 6 products — scarcity in the section itself
- Red accent to trigger urgency associations
- "Voir toutes les offres →" link at the end

**Product card in flash deals context:**
```
┌─────────────────┐
│   Product img   │
│  ┌──────────┐   │
│  │  −35%   │   │ ← Prominent badge
│  └──────────┘   │
│  Product name   │
│  ~~299 DH~~     │ ← Strikethrough original
│  194 DH         │ ← Sale price, bold, red
│  ▓▓▓▓▓░░ 68%   │ ← "Sold" progress bar
│  [Ajouter] +    │ ← Inline add-to-cart
└─────────────────┘
```

The progress bar is the most powerful element here. Even if it's not perfectly accurate, humans are wired to not want to miss the last units.

---

## 8. PRODUCT RECOMMENDATION SECTIONS

**Anti-pattern to avoid:** The dreaded 2-column product grid on mobile. It creates tiny thumbnails, truncated names, and a generic market feeling. This destroys premium perception.

**The Remo.ma product rail:** Horizontal scroll with **large cards** (1.2–1.4 cards visible at once on mobile). Single column feel, but with peek of next card. This forces full attention on each product as it scrolls.

**Section types and their psychological roles:**

### 8a. New Arrivals — The Novelty Loop
- Badge "Nouveau" on each card
- Light, airy section background (#FAFAFA or very subtle gradient)
- Products sorted by date added, genuinely new
- Headline: "Vient d'arriver" — casual, conversational, not corporate
- This section rewards frequent visitors ("there's always something new to see")

### 8b. Best Sellers — The Safety Section
- Social proof headline: "Les plus aimés" or "Plébiscités par nos clients"
- Star ratings visible on cards (average + review count)
- "Meilleure vente" badge in amber/gold
- These are conversion machines — users who are hesitant buy what others buy

### 8c. "Vous aimerez aussi" — The Algorithm Section (future)
- Personalized based on browsing history (cookies/localStorage)
- Falls back to "trending this week" for new visitors
- This section is why Amazon has a 35% revenue contribution from recommendations

**Universal product card design principles:**
- Image ratio: square (1:1) for consistency, or 4:3 for lifestyle
- Image quality: always webp, lazy loaded, with skeleton state
- Brand name: small, muted, above product name
- Product name: max 2 lines, ellipsis
- Price: large, bold. If discounted: original struck through above
- Rating: small stars + count
- Quick-add button: appears on tap/hover, doesn't require going to PDP

---

## 9. EDITORIAL SPOTLIGHT — THE PREMIUM DIFFERENTIATOR

This section separates Remo.ma from generic e-commerce. It's a **curated story** — a collection presented as editorial content.

**Concept: "La Sélection de la Semaine"**
```
┌─────────────────────────────────┐
│                                 │
│   La Sélection                  │
│   de la Semaine                 │
│                                 │
│   [Full-bleed lifestyle image]  │
│   Maison Moderne                │
│   8 produits sélectionnés       │
│                                 │
│   [Voir la sélection →]         │
│                                 │
└─────────────────────────────────┘
```

This looks like Net-a-Porter, not Jumia. It communicates curation, taste, and editorial authority. Even if the backend is simple (a tagged category), the frontend presentation elevates everything.

**Alternates:**
- "Le look du moment" (fashion)
- "Chambre parfaite pour moins de 1000 DH" (home, price point editorial)
- "Nos coups de cœur cette semaine"

The content doesn't change weekly literally — even monthly rotation creates freshness. The key is the *format* of the section, not the frequency.

---

## 10. CUSTOMER PROOF — THE CLOSING ARGUMENT

By the time users reach this section, they've seen products they want. This section removes the last remaining friction: *"Can I trust this site?"*

**Elements:**
- 3 customer quotes (real, unedited-sounding, specific — "J'ai reçu ma commande en 2 jours à Marrakech" is more convincing than "Super service!")
- Star rating display: aggregate (4.8/5 from 12,400 avis)
- Verified purchase badge
- One quote in Arabic to signal Moroccan authenticity

**Design:** Clean white cards. Soft shadow. Circular avatar (can be initial-based if no photo). This section should feel light and warm, not corporate.

---

## 11. BRAND VALUES — THE LOYALTY ANCHOR

**Purpose:** Emotional connection and differentiation. What makes Remo.ma *Moroccan* and worth supporting over AliExpress?

**Messaging pillars:**
- "100% Marocain" — local pride
- "Stock au Maroc" — no long international waits
- "Livraison en 2-4 jours" — concrete promise, not vague

**Design:** Dark section (navy background) for contrast and gravitas. Large numbers with counters (50,000+ clients, 15,000+ produits). This contrast in the page creates visual relief and signals the section's importance through the dark-on-light shift.

---

## 12. MOBILE UX — THE FIRST-CLASS PRINCIPLES

Every layout decision must pass the **thumb test**: can a user with one hand, scrolling with their right thumb, access every important element?

**Thumb zone mapping (mobile):**
```
┌─────────────┐
│   ✗ Hard    │ ← Top of screen (search, logo)
│   △ OK      │
│   ✓ Natural │ ← Bottom 40% of screen
│   ✓ Natural │ ← Buttons, CTAs must live here
└─────────────┘
```

**Rules:**
1. Primary CTA always bottom-anchored or center-screen — never top-right
2. Product images: minimum 44px touch targets for add-to-cart
3. No horizontal overflow / accidental scrolling
4. Section headers: 18px minimum, bold, left-aligned
5. Section padding: 20px horizontal minimum (never less)
6. Card heights: consistent within a row (use aspect-ratio, not fixed heights)
7. Font sizes: body 15px minimum, price 20px+, no 12px anywhere important
8. Bottom navigation bar: persistent on mobile with Home, Categories, Search, Cart, Account

---

## 13. SCROLL PSYCHOLOGY — THE ENGAGEMENT LOOP

**The 3-act scroll structure:**

**Act 1 (0–500px): Hook**
Hero + Trust Bar. The user decides in 3 seconds. We need visual impact + emotional resonance immediately. This is not the place for information — it's the place for feeling.

**Act 2 (500px–2000px): Discovery Spiral**
Categories → Flash Deals → New Arrivals. Each section provides a different stimulus: orientation, urgency, curiosity. The user is in "active mode" — scanning, comparing, evaluating. Cards are large, images are rich, prices are visible.

**Act 3 (2000px+): Deepening**
Best Sellers → Editorial → Reviews → Brand. The user who has scrolled this far is either very interested or researching trust. Both profiles benefit from social proof (reviews), curation (editorial), and emotional connection (brand values).

**Scroll engagement mechanics:**

- **Section reveals:** Each section fades/slides in as it enters viewport (Framer Motion `whileInView`). Creates a "reward" feeling — the page *responds* to the user's scrolling.
- **Sticky micro-interactions:** The cart icon in the header animates when an item is added from anywhere on the page.
- **Momentum sections:** Flash deals countdown is always live — every time the user glances at it, time has passed. Urgency is continuously refreshed.
- **Infinite curiosity:** At the end of every product rail, "Voir tout →" leads deeper into the catalog. The homepage never says "you've seen everything."

**The anti-boredom principle:** No two consecutive sections should look the same. Alternate between:
- Light background / Dark background
- Horizontal scroll / Vertical layout  
- Image-heavy / Text-forward
- Urgency-tone / Calm-premium tone

This creates visual rhythm — the same reason magazines alternate spreads. The eye needs contrast to stay engaged.

---

## 14. VISUAL MERCHANDISING STRATEGY

**Image discipline:**
- All product images: same ratio, white or light neutral background in product cards
- Lifestyle/editorial images: full-bleed, rich, people-centric (not product on white)
- No watermarks, no stretched images, no pixelation — ever
- Lazy load everything below the fold

**Color system for sections:**
- Hero: full color / dark overlay
- Trust bar: pure white
- Categories: soft off-white (#F8F9FA)
- Flash deals: very light red tint (#FFF5F5) or white with red accents only
- New arrivals: pure white
- Best sellers: light warm gray
- Editorial: lifestyle image as background
- Brand values: deep navy (--color-secondary)
- Reviews: pure white

**Whitespace as a luxury signal:** Premium brands use more whitespace than budget brands. Every section needs breathing room — 48–64px vertical padding on mobile, 80–96px on desktop. The temptation to "fit more products" above the fold must be resisted. Density signals cheapness.

---

## 15. CONVERSION MICRO-DETAILS

The difference between a good homepage and a great one is 100 small decisions:

- **Price anchoring:** Always show original price crossed out, even if discount is only 10%. The crossing-out activates loss aversion.
- **Badge language:** "−35%" not "PROMO". Numbers convert better than labels.
- **Stock scarcity:** "Plus que 3 en stock" on certain products. True or not, it accelerates decisions.
- **Free shipping threshold:** Permanently visible in announcement bar AND in cart. "Plus que 120 DH pour la livraison gratuite" is one of the highest-converting messages in e-commerce.
- **Add-to-cart friction:** Zero clicks from product card to cart. One tap, done, cart badge updates. No redirect to product page required for impulse items.
- **Search as discovery:** The search bar placeholder should rotate: "Chercher un téléphone...", "Chercher une robe...", "Chercher pour la maison..." — this plants product ideas even for users who didn't know what they wanted.
- **Social proof numbers:** Display real-time-looking metrics ("127 personnes regardent cette page") on product detail pages. On homepage, aggregate metrics ("12,400+ avis 5 étoiles").

---

## FINAL PRINCIPLE

The homepage of Remo.ma should make a user feel what they feel when they walk into a beautifully designed store in a premium mall — except it opens on their phone, loads in under 2 seconds, and speaks their language.

Every pixel is intentional. Every section earns its place by serving either trust, discovery, or urgency — and usually all three at once.

**The test:** Show the homepage (without branding) to a Moroccan smartphone user for 5 seconds. Do they say "c'est propre" or do they scroll past looking for something? If it's the former, we've done our job.

---
*Document version 1.0 — Remo.ma Homepage Strategy*
*Ready for implementation phase*
