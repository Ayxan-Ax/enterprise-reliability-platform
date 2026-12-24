import { logger, Category } from '@/lib/logger';
import { measure } from '@/lib/perf';

type Options = RequestInit & {
  category?: Category;
  timeoutMs?: number;
  retries?: number;
  onUnauthorized?: () => Promise<boolean>;
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const retryable = (s: number) => s === 429 || s >= 500;

export async function http(url: string, opts: Options = {}): Promise<Response> {
  const { category = 'api', timeoutMs = 5000, onUnauthorized, ...init } = opts;
  const method = (init.method ?? 'GET').toUpperCase();
  const idempotent = ['GET', 'HEAD', 'PUT', 'DELETE'].includes(method);
  const retries = opts.retries ?? (idempotent ? 3 : 0);
  let refreshed = false;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await measure(category, `${method} ${url}`, () =>
        fetch(url, { ...init, signal: ctrl.signal })
      );

      if (res.status === 401 && onUnauthorized && !refreshed) {
        refreshed = true;
        if (await onUnauthorized()) {
          attempt--;
          continue;
        }
      }
      if (!retryable(res.status) || attempt === retries) return res;
      logger.warn(category, 'Retrying request', { url, status: res.status, attempt });
    } catch (err) {
      const reason = err instanceof Error ? err.name : 'unknown';
      if (attempt === retries) {
        logger.error(category, 'Request failed', { url, reason, attempt });
        throw err;
      }
      logger.warn(category, 'Retrying request', { url, reason, attempt });
    } finally {
      clearTimeout(timer);
    }
    await sleep(2 ** attempt * 300);
  }
  throw new Error('unreachable');
}