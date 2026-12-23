import { afterEach, describe, expect, it, vi } from 'vitest';
import { BUILT_IN_INDEXNOW_KEY, getIndexNowKey, localizedUrls, submitToIndexNow } from '../indexnow';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('getIndexNowKey', () => {
  it('falls back to the built-in public key when INDEXNOW_KEY is not set', () => {
    vi.stubEnv('INDEXNOW_KEY', '');
    expect(getIndexNowKey()).toBe(BUILT_IN_INDEXNOW_KEY);
    expect(BUILT_IN_INDEXNOW_KEY).toMatch(/^[a-zA-Z0-9-]{8,128}$/);
  });

  it('lets INDEXNOW_KEY override the built-in key', () => {
    vi.stubEnv('INDEXNOW_KEY', '  my-own-key-1234  ');
    expect(getIndexNowKey()).toBe('my-own-key-1234');
  });

  it('rejects a malformed INDEXNOW_KEY instead of sending it', () => {
    vi.stubEnv('INDEXNOW_KEY', 'bad key!');
    expect(getIndexNowKey()).toBeNull();
  });
});

describe('submitToIndexNow', () => {
  it('posts only remo.ma URLs, deduplicated, with the key and its location', async () => {
    vi.stubEnv('INDEXNOW_KEY', '');
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 202 }));
    vi.stubGlobal('fetch', fetchMock);

    const result = await submitToIndexNow([
      ...localizedUrls('/product/x'),
      'https://remo.ma/fr/product/x',
      'https://example.com/elsewhere',
    ]);

    expect(result).toEqual({ ok: true, status: 202 });
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body).toEqual({
      host:        'remo.ma',
      key:         BUILT_IN_INDEXNOW_KEY,
      keyLocation: 'https://remo.ma/indexnow-key.txt',
      urlList:     ['https://remo.ma/fr/product/x', 'https://remo.ma/ar/product/x'],
    });
  });
});
