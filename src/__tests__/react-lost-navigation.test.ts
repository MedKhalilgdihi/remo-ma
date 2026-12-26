/**
 * The loader that keeps category filters, sort and page links from getting
 * stuck (src/webpack/react-lost-navigation.cjs) must still find its line in the
 * React that Next ships.
 *
 * If this fails after an update of Next: look in the file below for
 * "function pingSuspendedRoot". If the ping is no longer dropped there, delete
 * the loader, its rule in next.config.ts and this test. If the line only
 * changed shape, update the loader.
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);
const loader = require('../webpack/react-lost-navigation.cjs') as (
  this: { emitWarning: (e: Error) => void }, source: string,
) => string;

const REACT_IN_NEXT = 'node_modules/next/dist/compiled/react-dom/cjs/react-dom-client.production.js';

describe('React keeps a navigation whose data arrives while it renders', () => {
  it('finds and fixes the line in the installed version', () => {
    const emitWarning = vi.fn();
    const source = readFileSync(REACT_IN_NEXT, 'utf8');
    const fixed  = loader.call({ emitWarning }, source);

    expect(emitWarning).not.toHaveBeenCalled();
    const ping = fixed.slice(fixed.indexOf('function pingSuspendedRoot'), fixed.indexOf('function retryTimedOutBoundary'));
    expect(ping).toContain('? prepareFreshStack(root, 0) : (workInProgressRootPingedLanes |= pingedLanes)');
    // Nothing else moves, and the file is still valid JavaScript
    expect(fixed.length - source.length).toBeLessThan(80);
    expect(() => new Function(fixed)).not.toThrow();
  });

  it('leaves another version unchanged, with a warning', () => {
    const emitWarning = vi.fn();
    expect(loader.call({ emitWarning }, 'function other() {}')).toBe('function other() {}');
    expect(emitWarning).toHaveBeenCalledOnce();
  });
});
