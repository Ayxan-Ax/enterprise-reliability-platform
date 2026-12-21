import { logger, Category } from '@/lib/logger';

const SLOW_MS: Record<Category, number> = {
  order: 1000,
  payment: 2000,
  inventory: 800,
  api: 1500,
  ui: 100,
};

export async function measure<T>(
  category: Category,
  name: string,
  fn: () => Promise<T> | T
): Promise<T> {
  const start = performance.now();
  try {
    return await fn();
  } finally {
    const ms = Math.round(performance.now() - start);
    const ctx = { name, ms };
    if (ms > SLOW_MS[category]) {
      logger.warn(category, `Slow operation: ${name}`, ctx);
    } else {
      logger.debug(category, `Completed: ${name}`, ctx);
    }
  }
}