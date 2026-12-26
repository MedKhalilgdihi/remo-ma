/**
 * HeroSection — homepage banners (server part).
 *
 * Builds the slides and side banners from REAL data only, then hands them
 * to HeroCarousel (client) for the rotation:
 *   slide 1 → what the shop sells (page <h1>), a product of its three biggest departments
 *   slide 2 → biggest phone sub-category (e.g. Coques Samsung), its real count
 *   slide 3 → biggest department besides protection (e.g. Chargeurs et câbles)
 *   side    → biggest real discount (or cash on delivery) + delivery fee
 * Delivery / payment values come from lib/geo/facts.ts (same as checkout).
 */

import HeroCarousel, { type HeroSlide, type HeroSideBanner } from './HeroCarousel';
import {
  DELIVERY_DAYS_TYPICAL,
  SHIPPING_FEE_MIN,
  FREE_SHIPPING_THRESHOLD,
} from '@/lib/geo/facts';
import {
  phoneCategoryLabel,
  modelsFr,
  productsAr,
  productsFr,
} from '@/lib/catalog/phone-brands';
import { storeHeadline, storeRangeShort } from '@/lib/brand/store-scope';
import type { Category, Product } from '@/types';

interface HeroSectionProps {
  locale:          string;
  /** Photo for slide 1 when the departments have none */
  products:        Product[];
  /** Top-level categories with products, biggest first */
  departments:     Category[];
  /** Case sub-categories with products, biggest first */
  phoneCategories: Category[];
  /** Best sellers with a photo, per department and sub-category slug */
  productsBySlug:  Record<string, Product[]>;
  /** Exact number of products in the catalogue, or null to omit it */
  catalogSize:     number | null;
  /** Biggest real discount in % (0 = none) */
  maxDiscountPct:  number;
}

/** First sentence of a WooCommerce category description (store-written text). */
function firstSentence(text: string | undefined, max = 120): string | null {
  if (!text) return null;
  const clean = text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (!clean) return null;
  const end = clean.search(/[.!?](\s|$)/);
  const sentence = end > 0 ? clean.slice(0, end + 1) : clean;
  return sentence.length > max ? `${sentence.slice(0, max - 1).trimEnd()}…` : sentence;
}

function toImages(products: Product[], locale: string): HeroSlide['images'] {
  return products
    .filter(p => !!p.images[0]?.url)
    .slice(0, 3)
    .map(p => ({
      src:  p.images[0].url,
      alt:  p.images[0].alt || (locale === 'ar' ? p.name.ar : p.name.fr),
      href: `/${locale}/product/${p.slug}`,
    }));
}

export default function HeroSection({
  locale,
  products,
  departments,
  phoneCategories,
  productsBySlug,
  catalogSize,
  maxDiscountPct,
}: HeroSectionProps) {
  const isAr = locale === 'ar';
  const t    = DELIVERY_DAYS_TYPICAL;

  // One product per department; its tile (« Tous les rayons ») shows the first one
  const mix = departments.slice(0, 3).flatMap(({ slug }) => productsBySlug[slug]?.[1] ?? productsBySlug[slug]?.[0] ?? []);

  const range = storeRangeShort(locale);

  // ── Slide 1 — brand message, carries the page <h1> ──────────────────────
  const slides: HeroSlide[] = [{
    id:           'remo',
    tone:         'deep',
    eyebrow:      isAr ? 'توصيل لكل المدن · الدفع عند الاستلام' : 'Livraison partout au Maroc · Paiement à la livraison',
    title:        storeHeadline(locale),
    sub:          catalogSize
      ? `${isAr ? productsAr(catalogSize) : productsFr(catalogSize)}${isAr ? ':' : ' :'} ${range.charAt(0).toLowerCase()}${range.slice(1)}`
      : range,
    ctaLabel:     isAr ? 'تصفح الأقسام' : 'Voir les rayons',
    ctaHref:      `/${locale}#rayons`,
    secondaryLabel: isAr ? 'اختر هاتفك' : 'Choisir mon téléphone',
    secondaryHref:  `/${locale}#shop-by-phone`,
    images:       toImages(mix.length ? mix : products, locale),
    headingLevel: 1,
  }];

  // ── Slides 2–3 — the biggest phone brand, the biggest other department ──
  const tones: HeroSlide['tone'][] = ['soft', 'sand'];
  const other = departments.find(c => c.slug !== 'protection');
  [...phoneCategories.slice(0, 1), ...(other ? [other] : [])].forEach((cat, i) => {
    const images = toImages(productsBySlug[cat.slug] ?? [], locale);
    if (images.length === 0) return;
    const label = phoneCategoryLabel(cat, locale);
    const count = cat.productCount ?? 0;
    // Reviewed FR/AR copy from lib/catalog/category-copy.ts (empty AR → template below)
    const description = firstSentence(isAr ? cat.description?.ar : cat.description?.fr);
    slides.push({
      id:           cat.slug,
      tone:         tones[i],
      eyebrow:      isAr ? productsAr(count) : label.isPhoneBrand ? modelsFr(count) : productsFr(count),
      title:        label.title,
      sub:          description ?? (isAr
        ? `توصيل لكل المدن خلال ${t.min} إلى ${t.max} أيام.`
        : `Livraison partout au Maroc en ${t.min} à ${t.max} jours.`),
      ctaLabel:     isAr ? 'تصفح المجموعة' : 'Voir la collection',
      ctaHref:      `/${locale}/category/${cat.slug}`,
      images,
      headingLevel: 2,
    });
  });

  // ── Side banners — real discount (or COD) + real delivery fee ───────────
  const sideBanners: HeroSideBanner[] = [
    maxDiscountPct >= 5
      ? {
          id:      'deals',
          tone:    'sale',
          icon:    'tag',
          eyebrow: isAr ? 'العروض' : 'Promotions',
          title:   isAr ? `حتى ‎-${maxDiscountPct}%` : `Jusqu’à -${maxDiscountPct} %`,
          sub:     isAr ? 'على مجموعة من المنتجات' : 'Sur une sélection d’articles',
          href:    `/${locale}/deals`,
        }
      : {
          id:      'cod',
          tone:    'soft',
          icon:    'banknote',
          eyebrow: isAr ? 'الدفع' : 'Paiement',
          title:   isAr ? 'عند الاستلام' : 'À la livraison',
          sub:     isAr ? 'ادفع نقداً عند الاستلام' : 'En espèces à la réception',
          href:    `/${locale}/livraison`,
        },
    {
      id:      'delivery',
      tone:    'deep',
      icon:    'truck',
      eyebrow: isAr ? 'التوصيل' : 'Livraison',
      title:   isAr ? `مجاني من ${FREE_SHIPPING_THRESHOLD} درهم` : `Gratuite dès ${FREE_SHIPPING_THRESHOLD} DH`,
      sub:     isAr ? `وإلا من ${SHIPPING_FEE_MIN} دراهم، خلال ${t.min} إلى ${t.max} أيام` : `Sinon dès ${SHIPPING_FEE_MIN} DH, en ${t.min} à ${t.max} jours`,
      href:    `/${locale}/livraison`,
    },
  ];

  return (
    <section dir={isAr ? 'rtl' : 'ltr'} aria-labelledby="hero-headline" className="bg-white">
      <div className="container-remo pb-2 pt-4 sm:pt-6">
        <HeroCarousel
          slides={slides}
          sideBanners={sideBanners}
          isRTL={isAr}
          labels={{
            prev:     isAr ? 'السابق' : 'Précédent',
            next:     isAr ? 'التالي' : 'Suivant',
            slide:    isAr ? 'شريحة' : 'Bannière',
            carousel: isAr ? 'عروض ريمو.ما' : 'À la une sur Remo.ma',
          }}
        />
      </div>
    </section>
  );
}
