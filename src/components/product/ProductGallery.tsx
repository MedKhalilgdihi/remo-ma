/* eslint-disable */
'use client';

/**
 * ProductGallery — Remo.ma product image viewer.
 *
 * Mobile:  full-width swipeable images with dot indicator.
 * Desktop: large main image + vertical thumbnail strip on the left.
 *
 * Design principles:
 *  • Image is the hero — no chrome, no distraction.
 *  • Thumbnail strip left-aligned on desktop (natural reading flow for LTR,
 *    mirrored for RTL via CSS).
 *  • Dots: minimal, not intrusive — only visible on mobile.
 *  • Transition: cross-fade (300ms), not slide — more premium, less "carousel".
 *  • Zoom: tap-to-fullscreen on mobile via native dialog (no library).
 *  • Discount badge floats on the image (reused pattern from ProductCard).
 */

import { useState, useCallback } from 'react';
import Image from 'next/image';
import { X, ZoomIn } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn, getDiscountPercent } from '@/lib/utils';
import type { ProductImage } from '@/types';

// ─── Props ────────────────────────────────────────────────────────────────────

interface ProductGalleryProps {
  images: ProductImage[];
  productName: string;
  price: number;
  originalPrice?: number;
  isRTL?: boolean;
}

// ─── Lightbox ─────────────────────────────────────────────────────────────────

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
      {/* Close button */}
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

      {/* Image — constrained to viewport */}
      <div
        className="relative w-[92vw] h-[92vw] max-w-[680px] max-h-[680px]"
        onClick={e => e.stopPropagation()}
      >
        <Image
          src={image.url}
          alt={image.alt || name}
          fill
          className="object-contain"
          sizes="92vw"
          priority
        />
      </div>
    </motion.div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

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

  // Fallback: if no images, show placeholder
  const hasImages = images.length > 0;
  const activeImage = hasImages ? images[activeIndex] : null;

  const prev = useCallback(() => {
    setActiveIndex(i => (i === 0 ? images.length - 1 : i - 1));
  }, [images.length]);

  const next = useCallback(() => {
    setActiveIndex(i => (i === images.length - 1 ? 0 : i + 1));
  }, [images.length]);

  // Touch swipe support
  let touchStartX = 0;
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const delta = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 40) {
      isRTL ? (delta > 0 ? prev() : next()) : (delta > 0 ? next() : prev());
    }
  };

  return (
    <>
      <div
        className={cn(
          'flex gap-3',
          // Desktop: thumbnails left, main right
          'flex-col md:flex-row',
          isRTL && 'md:flex-row-reverse',
        )}
      >
        {/* ── Thumbnail strip (desktop only) ── */}
        {hasImages && images.length > 1 && (
          <div
            className={cn(
              'hidden md:flex flex-col gap-2',
              'w-[72px] flex-none',
            )}
          >
            {images.map((img, i) => (
              <button
                key={img.id}
                onClick={() => setActiveIndex(i)}
                aria-label={img.alt || `Image ${i + 1}`}
                className={cn(
                  'relative w-[72px] h-[72px] rounded-[10px] overflow-hidden flex-none',
                  'transition-all duration-200',
                  i === activeIndex
                    ? 'ring-2 ring-[var(--color-text-primary)] ring-offset-2'
                    : 'opacity-50 hover:opacity-80',
                  'bg-[#FAFAF8] border border-[#ECEAE7]',
                )}
              >
                <Image
                  src={img.url}
                  alt={img.alt || productName}
                  fill
                  className="object-contain p-1"
                  sizes="72px"
                />
              </button>
            ))}
          </div>
        )}

        {/* ── Main image ── */}
        <div className="flex-1 min-w-0">
          <div
            className={cn(
              'relative overflow-hidden rounded-[18px]',
              'bg-[#FAFAF8] border border-[#ECEAE7]',
              // Square on mobile, slightly taller than square on desktop
              'aspect-square md:aspect-[4/4.2]',
            )}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            {hasImages && activeImage ? (
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeIndex}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="absolute inset-0"
                >
                  <Image
                    src={activeImage.url}
                    alt={activeImage.alt || productName}
                    fill
                    className="object-contain p-4 sm:p-6"
                    sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 560px"
                    priority
                  />
                </motion.div>
              </AnimatePresence>
            ) : (
              /* No-image placeholder */
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-6xl opacity-20 select-none">🛍️</span>
              </div>
            )}

            {/* Discount badge — top left */}
            {discount >= 5 && (
              <div
                className={cn(
                  'absolute top-3.5',
                  isRTL ? 'right-3.5' : 'left-3.5',
                )}
              >
                <span
                  className={cn(
                    'inline-flex items-center px-[10px] py-[5px]',
                    'rounded-full text-[12px] font-bold text-white',
                    'bg-[rgba(0,0,0,0.72)] backdrop-blur-sm',
                    'leading-none tracking-tight',
                  )}
                >
                  −{discount}%
                </span>
              </div>
            )}

            {/* Zoom button — bottom right, desktop only */}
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

            {/* Dot indicators — mobile only */}
            {hasImages && images.length > 1 && (
              <div
                className={cn(
                  'md:hidden',
                  'absolute bottom-3 left-1/2 -translate-x-1/2',
                  'flex gap-1.5',
                )}
                aria-hidden="true"
              >
                {images.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveIndex(i)}
                    className={cn(
                      'rounded-full transition-all duration-200',
                      i === activeIndex
                        ? 'w-4 h-[5px] bg-white'
                        : 'w-[5px]  h-[5px] bg-white/50',
                    )}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Mobile thumbnail strip — horizontal scroll below main image */}
          {hasImages && images.length > 1 && (
            <div className="md:hidden flex gap-2 mt-2.5 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
              {images.map((img, i) => (
                <button
                  key={img.id}
                  onClick={() => setActiveIndex(i)}
                  className={cn(
                    'relative flex-none w-[56px] h-[56px] rounded-[9px] overflow-hidden',
                    'transition-all duration-200',
                    'bg-[#FAFAF8] border border-[#ECEAE7]',
                    i === activeIndex
                      ? 'ring-2 ring-[var(--color-text-primary)] ring-offset-1'
                      : 'opacity-45 hover:opacity-70',
                  )}
                >
                  <Image
                    src={img.url}
                    alt={img.alt || productName}
                    fill
                    className="object-contain p-1"
                    sizes="56px"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxOpen && activeImage && (
          <Lightbox
            image={activeImage}
            name={productName}
            onClose={() => setLightboxOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}

