'use client';

/**
 * Web Vitals reporter — tracks LCP, INP, CLS, FCP, TTFB.
 * Sends metrics to Google Analytics 4 as custom events.
 * Only loads client-side, zero server cost.
 */

import { useEffect } from 'react';

type Metric = {
  name: string;
  value: number;
  id: string;
  rating: 'good' | 'needs-improvement' | 'poor';
};

function sendToGA(metric: Metric) {
  // Send to GA4 if available
  if (typeof window !== 'undefined' && 'gtag' in window) {
    const gtag = (window as unknown as Record<string, (...args: unknown[]) => void>).gtag;
    gtag('event', metric.name, {
      event_category: 'Web Vitals',
      event_label: metric.id,
      value: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value),
      non_interaction: true,
      metric_rating: metric.rating,
    });
  }

  // Always log in development
  if (process.env.NODE_ENV === 'development') {
    const color = metric.rating === 'good' ? '🟢' : metric.rating === 'needs-improvement' ? '🟡' : '🔴';
    console.log(`${color} [vitals] ${metric.name}: ${metric.value.toFixed(1)} (${metric.rating})`);
  }
}

export default function WebVitalsReporter() {
  useEffect(() => {
    // Dynamic import to avoid blocking initial load
    import('web-vitals').then(({ onCLS, onINP, onLCP, onFCP, onTTFB }) => {
      onCLS(sendToGA);
      onINP(sendToGA);
      onLCP(sendToGA);
      onFCP(sendToGA);
      onTTFB(sendToGA);
    }).catch(() => {
      // web-vitals not available — silent fail
    });
  }, []);

  return null;
}
