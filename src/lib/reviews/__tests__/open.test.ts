import { afterEach, expect, it, vi } from 'vitest';

vi.mock('next/cache', () => ({ unstable_cache: <T>(fn: T) => fn }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

it('asks at a new address each time, so a cached "not installed" is never read again', async () => {
  vi.stubEnv('WC_API_URL', 'https://api.example.com/wp-json/wc/v3');
  vi.resetModules();
  vi.useFakeTimers();
  // The address as LiteSpeed sees it: a known one keeps its first answer.
  const kept = new Map<string, number>();
  let active = false;
  vi.stubGlobal('fetch', vi.fn(async (url: string) => {
    if (!kept.has(url)) kept.set(url, active ? 200 : 404);
    return new Response(null, { status: kept.get(url) });
  }));
  const { reviewsAreOpen } = await import('../wordpress.server');

  expect(await reviewsAreOpen()).toBe(false);
  active = true;
  vi.advanceTimersByTime(600_000);
  expect(await reviewsAreOpen()).toBe(true);
  expect([...kept.keys()].every((url) => url.startsWith('https://api.example.com/wp-json/wc-remo/v1?t='))).toBe(true);
});
