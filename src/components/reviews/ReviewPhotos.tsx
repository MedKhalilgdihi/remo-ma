'use client';

/**
 * Customer photos of a review: small thumbnails, full size on tap.
 * <dialog> brings focus trap, Escape and back-drop without a library.
 */

import { useRef, useState } from 'react';
import Image from 'next/image';
import { X } from 'lucide-react';
import type { ReviewPhoto } from '@/lib/reviews/types';

export default function ReviewPhotos({
  photos,
  alt,
  isRTL,
}: {
  photos: ReviewPhoto[];
  alt:    string;
  isRTL:  boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<ReviewPhoto | null>(null);

  const show = (photo: ReviewPhoto) => {
    setOpen(photo);
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();

  return (
    <>
      <ul className="mt-3 flex flex-wrap gap-2">
        {photos.map((photo, i) => (
          <li key={photo.url}>
            <button
              type="button"
              onClick={() => show(photo)}
              aria-label={isRTL ? `تكبير الصورة ${i + 1}` : `Agrandir la photo ${i + 1}`}
              className="relative block h-20 w-20 overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-surface-border)] bg-[var(--color-surface-muted)]"
            >
              <Image src={photo.url} alt={`${alt} (${i + 1})`} fill sizes="80px" quality={70} className="object-cover" />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        onClick={close}
        onClose={() => setOpen(null)}
        aria-label={alt}
        className="m-auto max-h-none max-w-none bg-transparent p-0 backdrop:bg-black/85"
      >
        {open && (
          <Image
            src={open.url}
            alt={alt}
            width={open.width}
            height={open.height}
            sizes="(max-width: 768px) 94vw, 720px"
            quality={75}
            className="h-auto max-h-[86vh] w-auto max-w-[94vw] rounded-[var(--radius-md)] object-contain md:max-w-[720px]"
          />
        )}
        <button
          type="button"
          onClick={close}
          aria-label={isRTL ? 'إغلاق' : 'Fermer'}
          className="fixed end-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[var(--color-text-primary)]"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </dialog>
    </>
  );
}
