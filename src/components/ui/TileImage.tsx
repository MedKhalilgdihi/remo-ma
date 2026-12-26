import { getImageProps } from 'next/image';
import { preload } from 'react-dom';
import { cn } from '@/lib/utils';

interface TileImageProps {
  src:       string;
  alt:       string;
  sizes:     string;
  quality?:  number;
  priority?: boolean;
  /**
   * Widest version offered. 640 suits a card: 280 px on a computer or half a
   * phone, times two or three for sharp screens. Smaller tiles need less.
   */
  maxWidth?: 256 | 384 | 640;
  className?: string;
}

/** Narrowest display in CSS px when `sizes` only holds pixels, else 0. */
function smallestSize(sizes: string): number {
  if (/\dv[wh]/.test(sizes)) return 0;
  // Last word of each entry: "(max-width: 640px) 150px, 230px" → 150, 230
  return Math.min(...sizes.split(',').map(entry => parseFloat(entry.trim().split(' ').at(-1) ?? '') || 0));
}

/**
 * next/image for small tiles (product cards, category tiles). Same optimised
 * URLs and `sizes`, but the list of versions stops at 640 px: next/image writes
 * seven, up to 1536 px, 1 KB of markup per photo that no screen ever picks.
 * Versions narrower than the tile itself are left out too.
 * No inline style either: ".tile-img" fills the parent (app/components.css).
 */
export default function TileImage({ src, alt, sizes, quality, priority, maxWidth = 640, className }: TileImageProps) {
  const { props } = getImageProps({ src, alt, sizes, quality, priority, fill: true });
  const smallest  = smallestSize(sizes);
  const versions  = (props.srcSet ?? '').split(', ').filter(v => {
    const width = Number(v.match(/ (\d+)w$/)?.[1]);
    return width >= smallest && width <= maxWidth;
  });
  const srcSet    = versions.join(', ') || undefined;
  const largest   = versions.at(-1)?.split(' ')[0] ?? props.src;

  if (priority) {
    preload(largest, { as: 'image', imageSrcSet: srcSet, imageSizes: sizes });
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- next/image's own URLs, shorter list
    <img
      alt={alt}
      loading={priority ? undefined : 'lazy'}
      fetchPriority={props.fetchPriority}
      decoding="async"
      className={cn('tile-img', className)}
      sizes={sizes}
      srcSet={srcSet}
      src={largest}
    />
  );
}
