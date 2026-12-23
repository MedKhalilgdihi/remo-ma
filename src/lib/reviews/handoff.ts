/**
 * How a customer arrives on /avis already identified (browser only):
 *  - personal link sent by the shop: /ar/avis#c=1042&k=…  (the #fragment is
 *    never sent to servers; it is removed from the address bar once read)
 *  - "Donner mon avis" on the tracking page: order + phone just typed there,
 *    passed in sessionStorage, never in the URL (analytics record URLs)
 */

const STORAGE_KEY = 'remo:avis';

export interface ReviewStart {
  order:  string;
  phone?: string;
  key?:   string;
}

export function saveReviewStart(start: ReviewStart): void {
  try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(start)); } catch { /* private mode */ }
}

export function takeReviewStart(): ReviewStart | null {
  const hash  = new URLSearchParams(window.location.hash.slice(1));
  const order = hash.get('c') ?? '';
  const key   = hash.get('k') ?? '';
  if (order && key) {
    window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    return { order, key };
  }
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) as ReviewStart : null;
  } catch {
    return null;
  }
}
