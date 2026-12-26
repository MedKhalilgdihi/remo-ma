'use client';

import { useState, useCallback, useRef } from 'react';
import Image from 'next/image';
import { X, ZoomIn } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn, getDiscountPercent } from '@/lib/utils';
import { buildGalleryAltFromName } from '@/lib/iseo';
import type { ProductImage } from '@/types';

interface ProductGalleryProps {
  images: ProductImage[];
  productName: string;
  price: number;
  originalPrice?: number;
  isRTL?: boolean;
}

function Lightbox({
  image,
  name,
  onClose,
}: {
  image: ProductImage;
  name: string;
  onClose: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'fixed inset-0 z-50',
        'bg-black/94 backdrop-blur-sm',
        'flex items-center justify-center',
      )}
      onClick={onClose}
      aria-modal="true"
      role="dialog"
      aria-label={name}
    >
      <button
        onClick={onClose}
        aria-label="Fermer"
        className={cn(
          'absolute top-4 right-4',
          'w-10 h-10 rounded-full',
          'bg-white/10 backdrop-blur-sm',
          'flex items-center justify-center',
          'text-white hover:bg-white/20 transition-colors',
        )}
      >
        <X size={20} />
      </button>
      <div
        className="relative w-[92vw] h-[92vw] max-w-[680px] max-h-[680px]"
        onClick={e => e.stopPropagation()}
      >
        <Image
          src={image.url}
          alt={buildGalleryAltFromName(name, 0, 'fr', image.alt)}
          fill
          className="object-contain"
          sizes="(max-width: 767px) 90vw, 680px"
          quality={85}
          priority
        />
      </div>
    </motion.div>
  );
}

export default function ProductGallery({
  images,
  productName,
  price,
  originalPrice,
  isRTL = false,
}: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const isOnSale = !!originalPrice && originalPrice > price;
  const discount = isOnSale ? getDiscountPercent(originalPrice!, price) : 0;

  const hasImages = images.length > 0;
  const activeImage = hasImages ? images[activeIndex] : null;

  const prev = useCallback(() => {
    setActiveIndex(i => (i === 0 ? images.length - 1 : i - 1));
  }, [images.length]);

  const next = useCallback(() => {
    setActiveIndex(i => (i === images.length - 1 ? 0 : i + 1));
  }, [images.length]);

  const touchStartXRef = useRef(0);
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const delta = touchStartXRef.current - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 40) {
      if (isRTL) { if (delta > 0) { prev(); } else { next(); } }
      else { if (delta > 0) { next(); } else { prev(); } }
    }
  };

  return (
    <>
      {/* Thumbnails sit on the inline-start side; dir="rtl" mirrors them. */}
      <div className="flex gap-3 flex-col md:flex-row">
        {hasImages && images.length > 1 && (
          <div className={cn('hidden md:flex flex-col gap-2', 'w-[72px] flex-none')}>
            {images.map((img, i) => (
              <button
                key={img.id}
                onClick={() => setActiveIndex(i)}
                aria-label={img.alt || `Image ${i + 1}`}
                className={cn(
                  'relative w-[72px] h-[72px] rounded-[var(--radius-md)] overflow-hidden flex-none',
                  'transition-all duration-200',
                  i === activeIndex
                    ? 'ring-2 ring-[var(--color-text-primary)] ring-offset-2'
                    : 'opacity-60 hover:opacity-100',
                  'bg-[var(--color-surface-product)] border border-[var(--color-surface-border)]',
                )}
              >
                <Image
                  src={img.url}
                  alt={buildGalleryAltFromName(productName, i, isRTL ? 'ar' : 'fr', img.alt)}
                  fill
                  className="object-contain p-1.5 mix-blend-multiply"
                  sizes="72px"
                  quality={60}
                />
              </button>
            ))}
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div
            className={cn(
              'relative overflow-hidden rounded-[20px]',
              'bg-[var(--color-surface-product)]',
              'aspect-square',
            )}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            {hasImages && activeImage ? (
              // initial={false}: the first image is visible in the server HTML
              // (it used to start at opacity 0 until JavaScript loaded).
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeIndex}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="absolute inset-0"
                >
                  <Image
                    src={activeImage.url}
                    alt={buildGalleryAltFromName(productName, activeIndex, isRTL ? 'ar' : 'fr', activeImage.alt)}
                    fill
                    className="object-contain p-6 sm:p-10 mix-blend-multiply"
                    // Real width of the photo on a phone: the screen minus the page
                    // margins and the frame. Nearly every phone then asks for the
                    // same file (1024), so it is more often ready on the server.
                    sizes="(max-width: 767px) calc(100vw - 80px), (max-width: 1279px) 50vw, 560px"
                    quality={75}
                    priority
                  />
                </motion.div>
              </AnimatePresence>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-6xl opacity-20 select-none">&#128717;</span>
              </div>
            )}

            {discount >= 5 && (
              <div className={cn('absolute top-3.5', isRTL ? 'right-3.5' : 'left-3.5')}>
                <span className={cn(
                  'inline-flex items-center px-[10px] py-[5px]',
                  'rounded-full text-[12px] font-bold text-white',
                  'bg-[rgba(0,0,0,0.72)] backdrop-blur-sm',
                  'leading-none tracking-tight',
                )}>
                  -{discount}%
                </span>
              </div>
            )}

            {hasImages && (
              <button
                onClick={() => setLightboxOpen(true)}
                aria-label="Agrandir l'image"
                className={cn(
                  'hidden md:flex',
                  'absolute bottom-3.5',
                  isRTL ? 'left-3.5' : 'right-3.5',
                  'w-9 h-9 rounded-full',
                  'bg-white/80 backdrop-blur-sm',
                  'items-center justify-center',
                  'text-[var(--color-text-primary)]',
                  'hover:bg-white transition-colors duration-150',
                  'shadow-[0_2px_8px_rgba(0,0,0,0.12)]',
                )}
              >
                <ZoomIn size={16} />
              </button>
            )}

            {hasImages && images.length > 1 && (
              <div
                className={cn('md:hidden', 'absolute bottom-3 left-1/2 -translate-x-1/2', 'flex gap-1.5')}
                aria-hidden="true"
              >
                {images.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveIndex(i)}
                    className={cn(
                      'rounded-full transition-all duration-200',
                      // On the light photo tile in both themes: always dark dots
                      i === activeIndex ? 'w-4 h-[5px] bg-[var(--color-ink)]' : 'w-[5px] h-[5px] bg-black/25',
                    )}
                  />
                ))}
              </div>
            )}
          </div>

          {hasImages && images.length > 1 && (
            <div className="md:hidden flex gap-2 mt-2.5 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
              {images.map((img, i) => (
                <button
                  key={img.id}
                  onClick={() => setActiveIndex(i)}
                  className={cn(
                    'relative flex-none w-[60px] h-[60px] rounded-[10px] overflow-hidden',
                    'transition-all duration-200',
                    'bg-[var(--color-surface-product)] border border-[var(--color-surface-border)]',
                    i === activeIndex
                      ? 'ring-2 ring-[var(--color-text-primary)] ring-offset-1'
                      : 'opacity-60 hover:opacity-100',
                  )}
                >
                  <Image
                    src={img.url}
                    alt={buildGalleryAltFromName(productName, i, isRTL ? 'ar' : 'fr', img.alt)}
                    fill
                    className="object-contain p-1.5 mix-blend-multiply"
                    sizes="56px"
                    quality={60}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {lightboxOpen && activeImage && (
          <Lightbox image={activeImage} name={productName} onClose={() => setLightboxOpen(false)} />
        )}
      </AnimatePresence>
    </>
  );
}
