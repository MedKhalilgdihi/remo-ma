'use client';

/**
 * AnimatedCounter — Count-up number animation.
 *
 * Triggers when the element enters the viewport (Intersection Observer).
 * Uses requestAnimationFrame for smooth easing — no dependencies beyond React.
 *
 * Usage:
 *   <AnimatedCounter to={12500} suffix="+" duration={1800} />
 */

import { useState, useEffect, useRef } from 'react';

interface AnimatedCounterProps {
  to:        number;
  from?:     number;
  duration?: number;   // ms
  suffix?:   string;
  prefix?:   string;
  className?: string;
  /** Format with locale separators e.g. 1,200 */
  format?:   boolean;
}

// Ease-out cubic
function easeOut(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export default function AnimatedCounter({
  to,
  from       = 0,
  duration   = 1600,
  suffix     = '',
  prefix     = '',
  className  = '',
  format     = true,
}: AnimatedCounterProps) {
  const [value, setValue]   = useState(from);
  const [started, setStarted] = useState(false);
  const ref  = useRef<HTMLSpanElement>(null);
  const raf  = useRef<number | null>(null);
  const startTime = useRef<number | null>(null);

  // Start when visible
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setStarted(true); },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Run animation
  useEffect(() => {
    if (!started) return;
    const tick = (timestamp: number) => {
      if (!startTime.current) startTime.current = timestamp;
      const elapsed = timestamp - startTime.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased    = easeOut(progress);
      setValue(Math.round(from + (to - from) * eased));
      if (progress < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, [started, from, to, duration]);

  const display = format
    ? value.toLocaleString('fr-MA')
    : String(value);

  return (
    <span ref={ref} className={className}>
      {prefix}{display}{suffix}
    </span>
  );
}
