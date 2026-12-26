'use client';

/**
 * /avis — the customer proves the order (number + phone, or personal link),
 * then rates each product they received: stars, optional text and photos.
 *
 * Nothing is trusted from here: the WordPress plugin checks the order, its
 * delivery and the product again on every request.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from '@/components/ui/ShopLink';
import { Camera, CheckCircle2, Loader2, Star, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { shrinkPhoto } from '@/lib/reviews/shrink-photo';
import { takeReviewStart, type ReviewStart } from '@/lib/reviews/handoff';
import { REVIEW_LIMITS, type ReviewableItem, type ReviewCheckResponse, type ReviewErrorCode } from '@/lib/reviews/types';

type ErrorKey = ReviewErrorCode | 'network';

const T = {
  fr: {
    order: 'Numéro de commande', orderHint: 'Ex : 1042',
    phone: 'Téléphone utilisé pour la commande',
    find: 'Continuer', finding: 'Vérification…',
    hello: (n: string) => (n ? `Merci ${n} !` : 'Merci !'),
    choose: (n: number) => `Commande n° ${n}. Notez les produits que vous avez reçus.`,
    empty: 'Aucun produit de cette commande ne peut être noté.',
    rating: 'Votre note', star: (n: number) => `${n} étoile${n > 1 ? 's' : ''}`,
    text: 'Votre avis (facultatif)', textHint: 'Qualité, couleur, tenue sur le téléphone…',
    photos: 'Photos du produit (facultatif)', addPhoto: 'Ajouter une photo', removePhoto: (n: number) => `Supprimer la photo ${n}`,
    photoHint: `${REVIEW_LIMITS.photos} photos maximum. Évitez les visages et les informations personnelles.`,
    photoError: 'Cette photo n’a pas pu être lue. Essayez avec une autre (JPEG ou PNG).',
    name: 'Nom affiché avec votre avis', needRating: 'Choisissez une note de 1 à 5 étoiles.',
    send: 'Envoyer mon avis', sending: 'Envoi…',
    consent: 'En envoyant, vous acceptez que votre avis, vos photos et le nom affiché soient publiés sur Remo.ma.',
    privacy: 'Politique de confidentialité',
    done: 'Avis reçu, merci. Il sera publié après vérification.', already: 'Vous avez déjà donné votre avis sur ce produit.',
    other: 'Une autre commande', home: 'Retour à la boutique',
    errors: {
      invalid: 'Vérifiez le numéro de commande et le téléphone.',
      not_found: 'Commande introuvable. Vérifiez le numéro de commande et le téléphone utilisé lors de la commande.',
      not_delivered: 'Cette commande n’est pas encore marquée comme livrée. Vous pourrez donner votre avis après la réception.',
      not_in_order: 'Ce produit ne fait pas partie de cette commande.',
      already_reviewed: 'Vous avez déjà donné votre avis sur ce produit.',
      photo: 'Une photo est trop lourde ou n’est pas une image. Retirez-la et réessayez.',
      too_many: 'Trop de tentatives. Patientez puis réessayez.',
      unavailable: 'Service momentanément indisponible. Réessayez plus tard.',
      network: 'Erreur de connexion. Vérifiez votre réseau puis réessayez.',
    } satisfies Record<ErrorKey, string>,
  },
  ar: {
    order: 'رقم الطلب', orderHint: 'مثال: 1042',
    phone: 'رقم الهاتف المستعمل في الطلب',
    find: 'متابعة', finding: 'جاري التحقق…',
    hello: (n: string) => (n ? `شكراً ${n}!` : 'شكراً!'),
    choose: (n: number) => `الطلب رقم ${n}. قيّم المنتجات التي توصلت بها.`,
    empty: 'لا يوجد في هذا الطلب منتج يمكن تقييمه.',
    rating: 'تقييمك', star: (n: number) => (n === 1 ? 'نجمة واحدة' : n === 2 ? 'نجمتان' : `${n} نجوم`),
    text: 'رأيك (اختياري)', textHint: 'الجودة، اللون، ثباته على الهاتف…',
    photos: 'صور المنتج (اختياري)', addPhoto: 'أضف صورة', removePhoto: (n: number) => `حذف الصورة ${n}`,
    photoHint: `${REVIEW_LIMITS.photos} صور كحد أقصى. تجنب الوجوه والمعلومات الشخصية.`,
    photoError: 'تعذرت قراءة هذه الصورة. جرّب صورة أخرى (JPEG أو PNG).',
    name: 'الاسم الذي يظهر مع رأيك', needRating: 'اختر تقييماً من 1 إلى 5 نجوم.',
    send: 'أرسل رأيي', sending: 'جاري الإرسال…',
    consent: 'بالإرسال، توافق على نشر رأيك وصورك والاسم الظاهر على ريمو.ما.',
    privacy: 'سياسة الخصوصية',
    done: 'توصلنا برأيك، شكراً لك. سيُنشر بعد المراجعة.', already: 'سبق أن أعطيت رأيك في هذا المنتج.',
    other: 'طلب آخر', home: 'العودة إلى المتجر',
    errors: {
      invalid: 'تحقق من رقم الطلب ورقم الهاتف.',
      not_found: 'لم يتم العثور على الطلب. تحقق من رقم الطلب ورقم الهاتف المستعمل عند الطلب.',
      not_delivered: 'هذا الطلب لم يُسجَّل بعد كطلب تم تسليمه. يمكنك إعطاء رأيك بعد التوصل به.',
      not_in_order: 'هذا المنتج ليس ضمن هذا الطلب.',
      already_reviewed: 'سبق أن أعطيت رأيك في هذا المنتج.',
      photo: 'إحدى الصور كبيرة جداً أو ليست صورة. احذفها وأعد المحاولة.',
      too_many: 'محاولات كثيرة. انتظر قليلاً ثم أعد المحاولة.',
      unavailable: 'الخدمة غير متاحة حالياً. أعد المحاولة لاحقاً.',
      network: 'خطأ في الاتصال. تحقق من الشبكة ثم أعد المحاولة.',
    } satisfies Record<ErrorKey, string>,
  },
};
type Texts = (typeof T)['fr'];

const FIELD = 'w-full rounded-[var(--radius-md)] border border-[var(--color-surface-border)] bg-white px-3.5 text-[16px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-text-primary)] focus:outline-none';
const LABEL = 'mb-1.5 block text-[13.5px] font-semibold text-[var(--color-text-primary)]';
const PRIMARY = 'flex h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-cta)] text-[15px] font-semibold text-white transition-colors hover:bg-[var(--color-cta-hover)] disabled:cursor-not-allowed disabled:opacity-50';

async function errorOf(res: Response): Promise<ErrorKey> {
  const data = await res.json().catch(() => null) as { error?: ErrorKey } | null;
  return data?.error && data.error in T.fr.errors ? data.error : 'unavailable';
}

export default function ReviewForm({ locale }: { locale: 'fr' | 'ar' }) {
  const t = T[locale];
  const [order, setOrder]       = useState('');
  const [phone, setPhone]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState<ErrorKey | null>(null);
  /** Identity that was accepted, sent again with each review */
  const [identity, setIdentity] = useState<ReviewStart | null>(null);
  const [found, setFound]       = useState<ReviewCheckResponse | null>(null);

  const check = useCallback(async (start: ReviewStart) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/reviews/check', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(start),
      });
      if (!res.ok) { setError(await errorOf(res)); return; }
      setFound(await res.json() as ReviewCheckResponse);
      setIdentity(start);
    } catch {
      setError('network');
    } finally {
      setLoading(false);
    }
  }, []);

  // Personal link or tracking page: skip the first form
  useEffect(() => {
    const start = takeReviewStart();
    if (!start) return;
    queueMicrotask(() => {
      setOrder(start.order);
      setPhone(start.phone ?? '');
      void check(start);
    });
  }, [check]);

  if (found && identity) {
    return (
      <div>
        <h2 className="text-[20px] font-bold text-[var(--color-text-primary)]">{t.hello(found.firstName)}</h2>
        <p className="mt-1 text-[14.5px] text-[var(--color-text-secondary)]">
          {found.items.length ? t.choose(found.order) : t.empty}
        </p>
        <ul className="mt-5 space-y-5">
          {found.items.map(item => (
            <li key={item.product}>
              <ItemForm item={item} identity={identity} firstName={found.firstName} locale={locale} t={t} />
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[14px] font-semibold">
          <Link href={`/${locale}`} className="py-2 text-[var(--color-primary)] hover:underline">{t.home}</Link>
          <button
            type="button"
            onClick={() => { setFound(null); setIdentity(null); setOrder(''); setPhone(''); }}
            className="py-2 text-[var(--color-text-secondary)] hover:underline"
          >
            {t.other}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={e => { e.preventDefault(); void check({ order: order.trim(), phone: phone.trim() }); }}
      className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-surface-border)] bg-white p-5 sm:p-6"
    >
      <div>
        <label htmlFor="avis-order" className={LABEL}>{t.order}</label>
        <input
          id="avis-order" type="text" inputMode="numeric" autoComplete="off" required
          value={order} onChange={e => setOrder(e.target.value)} placeholder={t.orderHint}
          className={cn(FIELD, 'h-12')}
        />
      </div>
      <div>
        <label htmlFor="avis-phone" className={LABEL}>{t.phone}</label>
        <input
          id="avis-phone" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" required
          value={phone} onChange={e => setPhone(e.target.value)} placeholder="06 XX XX XX XX"
          className={cn(FIELD, 'h-12', locale === 'ar' && 'text-right')}
        />
      </div>
      <ErrorNote message={error && t.errors[error]} />
      <button type="submit" disabled={loading} className={PRIMARY}>
        {loading && <Loader2 size={18} className="animate-spin" aria-hidden="true" />}
        {loading ? t.finding : t.find}
      </button>
    </form>
  );
}

function ErrorNote({ message }: { message: string | null }) {
  return (
    <div role="alert">
      {message && (
        <p className="rounded-[var(--radius-md)] border border-[var(--color-error-border)] bg-[var(--color-error-bg)] px-4 py-3 text-[13.5px] leading-relaxed text-[#991B1B]">
          {message}
        </p>
      )}
    </div>
  );
}

interface Photo { id: number; blob: Blob; preview: string }

function ItemForm({
  item, identity, firstName, locale, t,
}: {
  item:      ReviewableItem;
  identity:  ReviewStart;
  firstName: string;
  locale:    'fr' | 'ar';
  t:         Texts;
}) {
  const [rating, setRating]   = useState(0);
  const [text, setText]       = useState('');
  const [name, setName]       = useState(firstName);
  const [photos, setPhotos]   = useState<Photo[]>([]);
  const [reading, setReading] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent]       = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const nextId   = useRef(0);
  const doneNote = useRef<HTMLParagraphElement>(null);
  const uid = `avis-${item.product}`;

  // The form collapses into one line once sent: bring that line into view,
  // otherwise the customer is left looking at the next product
  useEffect(() => {
    if (sent) doneNote.current?.scrollIntoView({ block: 'center' });
  }, [sent]);

  const addPhotos = async (files: FileList | null) => {
    if (!files?.length) return;
    setReading(true);
    setMessage(null);
    let unreadable = false;
    const added: Photo[] = [];
    // One at a time: decoding several 12-megapixel photos at once can crash a small phone
    for (const file of Array.from(files).slice(0, REVIEW_LIMITS.photos - photos.length)) {
      try {
        const blob = await shrinkPhoto(file);
        added.push({ id: nextId.current++, blob, preview: URL.createObjectURL(blob) });
      } catch {
        unreadable = true;
      }
    }
    setPhotos(current => [...current, ...added].slice(0, REVIEW_LIMITS.photos));
    if (unreadable) setMessage(t.photoError);
    setReading(false);
  };

  const removePhoto = (photo: Photo) => {
    URL.revokeObjectURL(photo.preview);
    setPhotos(current => current.filter(p => p.id !== photo.id));
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating < 1) { setMessage(t.needRating); return; }
    setSending(true);
    setMessage(null);
    const form = new FormData();
    form.set('order', identity.order);
    if (identity.key) form.set('key', identity.key);
    else form.set('phone', identity.phone ?? '');
    form.set('product', String(item.product));
    form.set('rating', String(rating));
    form.set('text', text);
    form.set('name', name);
    form.set('lang', locale);
    photos.forEach((p, i) => form.append('photos', p.blob, `photo-${i + 1}.jpg`));
    try {
      const res = await fetch('/api/reviews', { method: 'POST', body: form });
      if (res.ok) {
        photos.forEach(p => URL.revokeObjectURL(p.preview));
        setSent(true);
      } else {
        setMessage(t.errors[await errorOf(res)]);
      }
    } catch {
      setMessage(t.errors.network);
    } finally {
      setSending(false);
    }
  };

  const productName = item.name[locale];
  const header = (
    <div className="flex items-center gap-3.5">
      <div className="relative h-16 w-16 flex-none overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-surface-muted)]">
        {item.image && <Image src={item.image} alt="" fill sizes="64px" className="object-cover" />}
      </div>
      <h3 className="text-[15px] font-semibold leading-snug text-[var(--color-text-primary)]" dir="auto">{productName}</h3>
    </div>
  );

  if (sent || item.reviewed) {
    return (
      <div className="rounded-[var(--radius-lg)] border border-[var(--color-surface-border)] bg-white p-5">
        {header}
        <p ref={doneNote} role="status" className="mt-4 flex items-start gap-2 text-[14px] font-medium text-[var(--color-primary)]">
          <CheckCircle2 size={18} className="mt-0.5 flex-none" aria-hidden="true" />
          {sent ? t.done : t.already}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={send} className="space-y-5 rounded-[var(--radius-lg)] border border-[var(--color-surface-border)] bg-white p-5 sm:p-6">
      {header}

      <fieldset>
        <legend className={LABEL}>{t.rating}</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map(n => (
            <label key={n} className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-[var(--radius-md)] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--color-primary)]">
              <input
                type="radio" name={`${uid}-rating`} value={n} checked={rating === n}
                onChange={() => setRating(n)} className="sr-only" aria-label={t.star(n)}
              />
              <Star
                size={34} strokeWidth={1.5} aria-hidden="true"
                className={n <= rating
                  ? 'fill-[var(--color-gold)] text-[var(--color-gold)]'
                  : 'fill-transparent text-[var(--color-text-muted)]'}
              />
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor={`${uid}-text`} className={LABEL}>{t.text}</label>
        <textarea
          id={`${uid}-text`} rows={4} dir={text ? 'auto' : undefined} maxLength={REVIEW_LIMITS.text}
          value={text} onChange={e => setText(e.target.value)} placeholder={t.textHint}
          className={cn(FIELD, 'py-3 leading-relaxed')}
        />
      </div>

      <div>
        <p className={LABEL} id={`${uid}-photos`}>{t.photos}</p>
        <ul className="flex flex-wrap gap-2.5" aria-labelledby={`${uid}-photos`}>
          {photos.map((p, i) => (
            <li key={p.id} className="relative h-20 w-20">
              {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
              <img src={p.preview} alt="" className="h-full w-full rounded-[var(--radius-md)] object-cover" />
              <button
                type="button" onClick={() => removePhoto(p)} aria-label={t.removePhoto(i + 1)}
                className="absolute -end-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-text-primary)] text-white"
              >
                <X size={14} aria-hidden="true" />
              </button>
            </li>
          ))}
          {photos.length < REVIEW_LIMITS.photos && (
            <li>
              <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-[var(--radius-md)] border border-dashed border-[var(--color-text-muted)] text-center text-[11px] font-medium leading-tight text-[var(--color-text-secondary)] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--color-primary)]">
                {reading
                  ? <Loader2 size={20} className="animate-spin" aria-hidden="true" />
                  : <Camera size={20} aria-hidden="true" />}
                {t.addPhoto}
                <input
                  type="file" accept="image/*" multiple disabled={reading || sending} className="sr-only"
                  onChange={e => { const input = e.currentTarget; void addPhotos(input.files).then(() => { input.value = ''; }); }}
                />
              </label>
            </li>
          )}
        </ul>
        <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--color-text-muted)]">{t.photoHint}</p>
      </div>

      <div>
        <label htmlFor={`${uid}-name`} className={LABEL}>{t.name}</label>
        <input
          id={`${uid}-name`} type="text" dir="auto" autoComplete="off" maxLength={REVIEW_LIMITS.name}
          value={name} onChange={e => setName(e.target.value)} className={cn(FIELD, 'h-12', locale === 'ar' && 'text-right')}
        />
      </div>

      <ErrorNote message={message} />

      <button type="submit" disabled={sending || reading} className={PRIMARY}>
        {sending && <Loader2 size={18} className="animate-spin" aria-hidden="true" />}
        {sending ? t.sending : t.send}
      </button>
      <p className="text-[12.5px] leading-relaxed text-[var(--color-text-muted)]">
        {t.consent}{' '}
        <Link href={`/${locale}/confidentialite`} target="_blank" className="underline">{t.privacy}</Link>
      </p>
    </form>
  );
}
