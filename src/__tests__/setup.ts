/**
 * Vitest global setup
 * Mocks modules that fail outside Next.js runtime
 */

import { vi } from 'vitest';

// Mock 'server-only' — it throws when imported outside Next.js server context
vi.mock('server-only', () => ({}));

// Mock next/cache — unstable_cache is not available in test environment
vi.mock('next/cache', () => ({
  unstable_cache: (fn: (...args: unknown[]) => unknown) => fn,
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));
