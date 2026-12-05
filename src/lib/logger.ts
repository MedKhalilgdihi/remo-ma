/**
 * lib/logger.ts — Structured production logger for Remo.ma
 *
 * • In production (Vercel): emits JSON lines compatible with Vercel Log Drain
 * • In development: emits colored, human-readable lines
 *
 * Zero runtime dependencies — uses only built-in console.
 * Safe to import from Server Components, Route Handlers, and middleware.
 *
 * Usage:
 *   import { log } from '@/lib/logger';
 *   log.info('wc:fetch', 'Fetched products', { count: 12, latency: 230 });
 *   log.error('wc:fetch', 'API unreachable', { endpoint: '/products', status: 503 });
 */

type Level = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  ts:      string;
  level:   Level;
  ns:      string;   // namespace / module name, e.g. 'wc:fetch'
  msg:     string;
  [k: string]: unknown;
}

const IS_PROD = process.env.NODE_ENV === 'production';
const IS_DEV  = !IS_PROD;

// ── ANSI colour codes (dev only) ──────────────────────────────────────────────
const C = {
  reset:  '\x1b[0m',
  dim:    '\x1b[2m',
  blue:   '\x1b[34m',
  yellow: '\x1b[33m',
  red:    '\x1b[31m',
  green:  '\x1b[32m',
  cyan:   '\x1b[36m',
} as const;

const LEVEL_COLOR: Record<Level, string> = {
  debug: C.dim,
  info:  C.cyan,
  warn:  C.yellow,
  error: C.red,
};

// ── Core emit ─────────────────────────────────────────────────────────────────

function emit(level: Level, ns: string, msg: string, ctx?: Record<string, unknown>): void {
  const ts = new Date().toISOString();

  if (IS_PROD) {
    // Vercel Log Drain expects NDJSON on stdout/stderr
    const entry: LogEntry = { ts, level, ns, msg, ...ctx };
    const out = JSON.stringify(entry);
    if (level === 'error' || level === 'warn') {
      console.error(out);
    } else {
      console.log(out);
    }
    return;
  }

  // Dev — human-readable
  const color  = LEVEL_COLOR[level];
  const prefix = `${C.dim}${ts.slice(11, 23)}${C.reset} ${color}${level.toUpperCase().padEnd(5)}${C.reset} ${C.green}[${ns}]${C.reset}`;
  const detail = ctx && Object.keys(ctx).length > 0
    ? ` ${C.dim}${JSON.stringify(ctx)}${C.reset}`
    : '';

  if (level === 'error') {
    console.error(`${prefix} ${msg}${detail}`);
  } else if (level === 'warn') {
    console.warn(`${prefix} ${msg}${detail}`);
  } else {
    console.log(`${prefix} ${msg}${detail}`);
  }
}

// ── Public API ────────────────────────────────────────────────────────────────

export const log = {
  debug: (ns: string, msg: string, ctx?: Record<string, unknown>) =>
    IS_DEV && emit('debug', ns, msg, ctx),

  info: (ns: string, msg: string, ctx?: Record<string, unknown>) =>
    emit('info', ns, msg, ctx),

  warn: (ns: string, msg: string, ctx?: Record<string, unknown>) =>
    emit('warn', ns, msg, ctx),

  error: (ns: string, msg: string, ctx?: Record<string, unknown>) =>
    emit('error', ns, msg, ctx),
} as const;

// ── Timing helper ─────────────────────────────────────────────────────────────

/**
 * Returns a function that logs the elapsed time when called.
 * Usage:
 *   const done = log.time('wc:fetch', 'getProducts');
 *   const data = await fetchSomething();
 *   done({ count: data.length });
 */
export function logTimer(ns: string, operation: string) {
  const start = Date.now();
  return (ctx?: Record<string, unknown>) => {
    const ms = Date.now() - start;
    emit('info', ns, `${operation} completed`, { ms, ...ctx });
  };
}

export default log;
