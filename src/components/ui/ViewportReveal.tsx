'use client';
/**
 * ViewportReveal — Defers rendering children until near the viewport.
 *
 * Performance contract:
 *  - Children are NOT mounted until the placeholder enters the viewport.
 *  - Once mounted, stays mounted (no unmount on scroll away).
 *  - rootMargin: '200px' → starts hydrating 200px before visible.
 *
 * Use for: heavy client components that are always below the fold
 * (SocialProofSection, ReviewsSection, LiveOrdersFeed, etc.)
 */

import { useEffect, useRef, useState, type ReactNode } from 'react';

interface ViewportRevealProps {
  children: ReactNode;
  /** Placeholder height keeps layout stable before reveal */
  placeholderHeight?: string;
  placeholderClassName?: string;
  /** How far before viewport to start hydrating (default 300px) */
  rootMargin?: string;
}

export default function ViewportReveal({
  children,
  placeholderHeight = '400px',
  placeholderClassName = '',
  rootMargin = '300px',
}: ViewportRevealProps) {
  const [revealed, setRevealed] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // If already in viewport on mount (e.g. user scrolled before JS loaded)
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight + parseInt(rootMargin)) {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold: 0 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin]);

  if (revealed) return <>{children}</>;

  return (
    <div
      ref={ref}
      style={{ minHeight: placeholderHeight }}
      className={placeholderClassName}
      aria-hidden="true"
    />
  );
}
