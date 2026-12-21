export type Level = 'debug' | 'info' | 'warn' | 'error';
export type Category = 'order' | 'payment' | 'inventory' | 'api' | 'ui';

const order: Level[] = ['debug', 'info', 'warn', 'error'];
const minLevel: Level = process.env.NODE_ENV === 'production' ? 'warn' : 'debug';
const SENSITIVE = ['password', 'token', 'cardNumber', 'cvv', 'email'];




function mask(ctx?: Record<string, unknown>) {
  if (!ctx) return undefined;
  return Object.fromEntries(
    Object.entries(ctx).map(([k, v]) => [k, SENSITIVE.includes(k) ? '***' : v])
  );
}

export type Entry = {
  time: string;
  level: Level;
  category: Category;
  msg: string;
  ctx?: Record<string, unknown>;
};

const MAX = 200;
const buffer: Entry[] = [];
const listeners = new Set<() => void>();

export const getLogs = () => buffer;
export const clearLogs = () => {
  buffer.length = 0;
  listeners.forEach((f) => f());
};
export const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

export function log(
  level: Level,
  category: Category,
  msg: string,
  ctx?: Record<string, unknown>
) {
  if (order.indexOf(level) < order.indexOf(minLevel)) return;
  const entry: Entry = {
    time: new Date().toISOString(),
    level,
    category,
    msg,
    ctx: mask(ctx),
  };
  buffer.push(entry);
  if (buffer.length > MAX) buffer.shift();
  listeners.forEach((f) => f());
  const fn = level === 'debug' ? 'log' : level;
  console[fn](`[${level}] [${category}] ${msg}`, entry.ctx ?? '');
}

export const logger = {
  debug: (c: Category, m: string, x?: Record<string, unknown>) => log('debug', c, m, x),
  info: (c: Category, m: string, x?: Record<string, unknown>) => log('info', c, m, x),
  warn: (c: Category, m: string, x?: Record<string, unknown>) => log('warn', c, m, x),
  error: (c: Category, m: string, x?: Record<string, unknown>) => log('error', c, m, x),
};