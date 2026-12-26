/**
 * Verified reviews of a product page (server component).
 *
 * Only reviews backed by a delivered order reach this component (see
 * lib/reviews). All star ratings are shown, newest first. Without a review
 * the section is a single invitation: an "0 avis" block would only cost trust.
 */

import Link from '@/components/ui/ShopLink';
import { BadgeCheck, PenLine } from 'lucide-react';
import type { ProductReview, ReviewSummary } from '@/lib/reviews/types';
import ReviewPhotos from './ReviewPhotos';
import Stars from './Stars';

const VISIBLE = 5;

export default function ProductReviews({
  reviews,
  summary,
  productName,
  locale,
}: {
  reviews:     ProductReview[];
  summary:     ReviewSummary | null;
  productName: string;
  locale:      string;
}) {
  const isAr = locale === 'ar';
  const visible = reviews.slice(0, VISIBLE);
  const more    = reviews.slice(VISIBLE);

  const rule = isAr
    ? 'التقييم متاح فقط لمن اشترى المنتج من ريمو.ما وتوصل به.'
    : 'Seuls les clients qui ont acheté et reçu le produit sur Remo.ma peuvent donner un avis.';

  const cta = (
    <Link
      href={`/${locale}/avis`}
      prefetch={false}
      className="inline-flex h-11 flex-none items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-text-primary)] px-5 text-[14px] font-semibold text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-surface-warm)]"
    >
      <PenLine size={16} aria-hidden="true" />
      {isAr ? 'أعط رأيك' : 'Donner mon avis'}
    </Link>
  );

  if (!summary) {
    return (
      <section
        id="avis"
        aria-labelledby="avis-title"
        className="mt-10 flex max-w-[820px] scroll-mt-24 flex-col gap-4 rounded-[var(--radius-lg)] bg-[var(--color-surface-warm)] p-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h2 id="avis-title" className="text-[16px] font-bold text-[var(--color-text-primary)]">
            {isAr ? 'توصلت بهذا المنتج؟' : 'Vous avez reçu ce produit ?'}
          </h2>
          <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--color-text-secondary)]">{rule}</p>
        </div>
        {cta}
      </section>
    );
  }

  const average = summary.average.toFixed(1);

  return (
    <section
      id="avis"
      aria-labelledby="avis-title"
      className="mt-12 max-w-[820px] scroll-mt-24 border-t border-[var(--color-surface-border)] pt-8 sm:pt-10"
    >
      <h2 id="avis-title" className="text-[length:var(--text-section-md)] font-bold text-[var(--color-text-primary)]">
        {isAr ? 'آراء الزبائن' : 'Avis clients'}
      </h2>

      <div className="mt-5 grid gap-6 sm:grid-cols-[auto_minmax(0,280px)_auto] sm:items-center sm:gap-10">
        <div>
          <p className="text-[40px] font-bold leading-none tabular-nums text-[var(--color-text-primary)]">
            <span dir="ltr">{average}</span>
            <span className="text-[16px] font-medium text-[var(--color-text-muted)]"> / 5</span>
          </p>
          <Stars rating={summary.average} size={20} className="mt-2" />
          <p className="mt-1 text-[13px] text-[var(--color-text-muted)]">
            {isAr ? `عدد التقييمات الموثقة: ${summary.count}` : `${summary.count} avis vérifié${summary.count > 1 ? 's' : ''}`}
          </p>
        </div>

        <ul className="space-y-1.5">
          {summary.stars.map((n, i) => (
            <li
              key={5 - i}
              className="flex items-center gap-2 text-[12.5px] tabular-nums text-[var(--color-text-secondary)]"
              aria-label={isAr ? `${5 - i} نجوم: ${n}` : `${5 - i} étoiles : ${n}`}
            >
              <span className="w-3 text-center" aria-hidden="true">{5 - i}</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--color-surface-muted)]" aria-hidden="true">
                <span className="block h-full rounded-full bg-[var(--color-gold)]" style={{ width: `${(n / summary.count) * 100}%` }} />
              </span>
              <span className="w-6 text-end" aria-hidden="true">{n}</span>
            </li>
          ))}
        </ul>

        <div className="sm:justify-self-end">{cta}</div>
      </div>

      <p className="mt-5 flex items-start gap-2 text-[13px] leading-relaxed text-[var(--color-text-secondary)]">
        <BadgeCheck size={16} className="mt-0.5 flex-none text-[var(--color-primary)]" aria-hidden="true" />
        {rule}
      </p>

      <ul className="mt-6 divide-y divide-[var(--color-surface-border)] border-y border-[var(--color-surface-border)]">
        {visible.map(r => <ReviewItem key={r.id} review={r} productName={productName} isAr={isAr} />)}
      </ul>

      {more.length > 0 && (
        <details className="group">
          <summary className="flex h-12 cursor-pointer list-none items-center justify-center text-[14px] font-semibold text-[var(--color-primary)] group-open:hidden [&::-webkit-details-marker]:hidden">
            {isAr ? `عرض باقي الآراء (${more.length})` : `Voir les autres avis (${more.length})`}
          </summary>
          <ul className="divide-y divide-[var(--color-surface-border)] border-b border-[var(--color-surface-border)]">
            {more.map(r => <ReviewItem key={r.id} review={r} productName={productName} isAr={isAr} />)}
          </ul>
        </details>
      )}
    </section>
  );
}

function ReviewItem({ review, productName, isAr }: { review: ProductReview; productName: string; isAr: boolean }) {
  const author = review.authorName || (isAr ? 'زبون' : 'Client');
  const date   = new Date(`${review.date}T12:00:00Z`).toLocaleDateString(isAr ? 'ar-MA' : 'fr-MA', {
    day: 'numeric', month: 'long', year: 'numeric',
  });

  return (
    <li className="py-5">
      <article>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <Stars rating={review.rating} label={isAr ? `${review.rating} من 5` : `${review.rating} sur 5`} />
          <span className="text-[14px] font-semibold text-[var(--color-text-primary)]" dir="auto">{author}</span>
          <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--color-primary)]">
            <BadgeCheck size={13} aria-hidden="true" />
            {isAr ? 'شراء موثق' : 'Achat vérifié'}
          </span>
          <time dateTime={review.date} className="text-[12px] text-[var(--color-text-muted)]">{date}</time>
        </div>
        {review.body && (
          // <bdi>: an Arabic review reads right to left on the French page (and
          // the reverse) while staying aligned with the rest of the list
          <p className="mt-2 whitespace-pre-line break-words text-[14.5px] leading-[1.7] text-[var(--color-text-secondary)]">
            <bdi lang={review.lang}>{review.body}</bdi>
          </p>
        )}
        {review.photos.length > 0 && (
          <ReviewPhotos
            photos={review.photos}
            isRTL={isAr}
            alt={isAr ? `صورة ${author} لـ ${productName}` : `Photo de ${author} : ${productName}`}
          />
        )}
      </article>
    </li>
  );
}
