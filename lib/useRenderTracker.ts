import { useEffect, useRef } from 'react';
import { logger } from '@/lib/logger';

export function useRenderTracker(name: string, maxPerSecond = 20) {
  const times = useRef<number[]>([]);

  useEffect(() => {
    const now = Date.now();
    times.current = [...times.current.filter((t) => now - t < 1000), now];
    if (times.current.length > maxPerSecond) {
      logger.warn('ui', `Too many renders: ${name}`, { count: times.current.length });
    }
  });
}