/**
 * /[locale]/avis — a customer rates the products of a delivered order.
 *
 * Reached from the personal WhatsApp link, the product page or order
 * tracking. noindex: a form with nothing to find in a search engine.
 */

import type { Metadata } from 'next';
import { BadgeCheck } from 'lucide-react';
import ReviewForm from '@/components/reviews/ReviewForm';
import Breadcrumb from '@/components/ui/Breadcrumb';
import { shareMetadata } from '@/lib/seo/share-metadata';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === 'ar';
  const title = isAr ? 'أعط رأيك في طلبك' : 'Donner mon avis';
  const description = isAr
    ? 'قيّم المنتجات التي توصلت بها من ريمو.ما، مع صور إن أردت.'
    : 'Notez les produits reçus de Remo.ma, avec des photos si vous le souhaitez.';

  return {
    title,
    description,
    robots: { index: false, follow: true },
    ...shareMetadata({ locale, title, description }),
  };
}

export default async function ReviewPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isAr = locale === 'ar';

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="min-h-[70vh] bg-[var(--color-surface-warm)]">
      <div className="container-remo py-6 sm:py-10">
        <div className="mx-auto max-w-[620px]">
          <Breadcrumb
            isRTL={isAr}
            className="mb-5"
            items={[
              { label: isAr ? 'الرئيسية' : 'Accueil', href: `/${isAr ? 'ar' : 'fr'}` },
              { label: isAr ? 'أعط رأيك' : 'Donner mon avis' },
            ]}
          />
          <h1 className="text-[length:var(--text-section-lg)] font-bold text-[var(--color-text-primary)]">
            {isAr ? 'أعط رأيك في طلبك' : 'Donnez votre avis'}
          </h1>
          <p className="mb-6 mt-2 flex items-start gap-2 text-[14.5px] leading-relaxed text-[var(--color-text-secondary)]">
            <BadgeCheck size={18} className="mt-0.5 flex-none text-[var(--color-primary)]" aria-hidden="true" />
            {isAr
              ? 'التقييم متاح فقط لمن اشترى المنتج من ريمو.ما وتوصل به.'
              : 'Seuls les clients qui ont acheté et reçu le produit sur Remo.ma peuvent donner un avis.'}
          </p>
          <ReviewForm locale={isAr ? 'ar' : 'fr'} />
        </div>
      </div>
    </div>
  );
}
